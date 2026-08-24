-- 1. Create notification ENUMs
CREATE TYPE notification_status AS ENUM ('pending', 'processing', 'sent', 'failed', 'cancelled', 'retry');
CREATE TYPE notification_delivery_status AS ENUM ('success', 'failed');
CREATE TYPE notification_channel AS ENUM ('whatsapp', 'email', 'sms');

-- 2. Modify Customers table for Marketing Opt-In
ALTER TABLE customers 
ADD COLUMN marketing_opt_in BOOLEAN DEFAULT false,
ADD COLUMN marketing_opt_in_at TIMESTAMPTZ,
ADD COLUMN marketing_opt_out_at TIMESTAMPTZ;

-- 3. Notification Settings
CREATE TABLE notification_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
  booking_confirmation_enabled BOOLEAN DEFAULT true,
  appointment_reminder_enabled BOOLEAN DEFAULT true,
  appointment_reminder_hours INTEGER DEFAULT 24 CHECK (appointment_reminder_hours BETWEEN 1 AND 168),
  cancellation_notification_enabled BOOLEAN DEFAULT true,
  reschedule_notification_enabled BOOLEAN DEFAULT true,
  reactivation_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Notification Templates
CREATE TABLE notification_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- e.g., 'appointment.created', 'appointment.reminder_due', 'customer.reactivation_requested', 'appointment.cancelled', 'appointment.rescheduled'
  channel notification_channel NOT NULL DEFAULT 'whatsapp',
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(organization_id, event_type, channel)
);

-- 5. Notification Jobs
CREATE TABLE notification_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  channel notification_channel NOT NULL DEFAULT 'whatsapp',
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  recipient TEXT NOT NULL, -- Snapshot of phone at queue time
  rendered_content TEXT NOT NULL, -- Snapshot of the parsed template
  payload JSONB DEFAULT '{}'::jsonb,
  status notification_status NOT NULL DEFAULT 'pending',
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  next_attempt_at TIMESTAMPTZ,
  locked_at TIMESTAMPTZ,
  locked_by TEXT,
  processed_at TIMESTAMPTZ,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for efficient worker claiming
CREATE INDEX idx_notification_jobs_claim ON notification_jobs (status, scheduled_for, next_attempt_at) 
WHERE status IN ('pending', 'retry', 'processing');

-- 6. Notification Delivery Attempts (Ledger)
CREATE TABLE notification_delivery_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  notification_job_id UUID NOT NULL REFERENCES notification_jobs(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_message_id TEXT,
  attempt_number INTEGER NOT NULL,
  status notification_delivery_status NOT NULL,
  error_code TEXT,
  error_message TEXT,
  duration_ms INTEGER,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger functions for updated_at
CREATE TRIGGER set_notification_settings_updated_at BEFORE UPDATE ON notification_settings FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_notification_templates_updated_at BEFORE UPDATE ON notification_templates FOR EACH ROW EXECUTE FUNCTION update_modified_column();
CREATE TRIGGER set_notification_jobs_updated_at BEFORE UPDATE ON notification_jobs FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- 7. Database RPC for Atomic Claiming (Worker)
CREATE OR REPLACE FUNCTION claim_notification_jobs(
    p_batch_size INTEGER,
    p_worker_id TEXT,
    p_lease_timeout_minutes INTEGER DEFAULT 10
) RETURNS SETOF notification_jobs AS $$
BEGIN
    RETURN QUERY
    WITH target_jobs AS (
        SELECT id
        FROM notification_jobs
        WHERE 
            -- Can claim if it's pending/retry and time has come, OR it's processing but timed out (crashed)
            (
                (status IN ('pending', 'retry') AND scheduled_for <= NOW() AND (next_attempt_at IS NULL OR next_attempt_at <= NOW()))
                OR
                (status = 'processing' AND locked_at < NOW() - (p_lease_timeout_minutes || ' minutes')::INTERVAL)
            )
        ORDER BY scheduled_for ASC
        LIMIT p_batch_size
        FOR UPDATE SKIP LOCKED
    )
    UPDATE notification_jobs
    SET 
        status = 'processing',
        locked_at = NOW(),
        locked_by = p_worker_id,
        attempt_count = attempt_count + 1,
        updated_at = NOW()
    FROM target_jobs
    WHERE notification_jobs.id = target_jobs.id
    RETURNING notification_jobs.*;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- 8. Database RPC for Outbox Enqueue (Can be called from Server Actions to guarantee atomicity inside a Supabase RPC)
CREATE OR REPLACE FUNCTION outbox_enqueue_notification(
    p_organization_id UUID,
    p_event_type TEXT,
    p_channel notification_channel,
    p_appointment_id UUID,
    p_customer_id UUID,
    p_recipient TEXT,
    p_rendered_content TEXT,
    p_scheduled_for TIMESTAMPTZ,
    p_idempotency_key TEXT,
    p_payload JSONB DEFAULT '{}'::jsonb
) RETURNS UUID AS $$
DECLARE
    v_job_id UUID;
BEGIN
    INSERT INTO notification_jobs (
        organization_id, event_type, channel, appointment_id, customer_id,
        recipient, rendered_content, payload, scheduled_for, idempotency_key
    ) VALUES (
        p_organization_id, p_event_type, p_channel, p_appointment_id, p_customer_id,
        p_recipient, p_rendered_content, COALESCE(p_payload, '{}'::jsonb), p_scheduled_for, p_idempotency_key
    )
    ON CONFLICT (idempotency_key) DO NOTHING
    RETURNING id INTO v_job_id;
    
    RETURN v_job_id;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Helper to cancel pending reminders when cancelled/rescheduled
CREATE OR REPLACE FUNCTION cancel_pending_notifications(
    p_appointment_id UUID,
    p_event_type TEXT
) RETURNS VOID AS $$
BEGIN
    UPDATE notification_jobs
    SET status = 'cancelled', updated_at = NOW()
    WHERE appointment_id = p_appointment_id 
      AND event_type = p_event_type 
      AND status IN ('pending', 'retry');
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- 9. RLS Policies
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_delivery_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for users in organization" ON notification_settings FOR SELECT USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable update for users in organization" ON notification_settings FOR UPDATE USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable insert for users in organization" ON notification_settings FOR INSERT WITH CHECK (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);

CREATE POLICY "Enable read for users in organization" ON notification_templates FOR SELECT USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable update for users in organization" ON notification_templates FOR UPDATE USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable insert for users in organization" ON notification_templates FOR INSERT WITH CHECK (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);

CREATE POLICY "Enable read for users in organization" ON notification_jobs FOR SELECT USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
-- Jobs are only inserted/updated via internal RPCs or Worker, but we allow insert/update for testing if needed.
-- Security Note: Status modification should technically be restricted, but for the MVP, standard org isolation is applied.
CREATE POLICY "Enable insert for users in organization" ON notification_jobs FOR INSERT WITH CHECK (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable update for users in organization" ON notification_jobs FOR UPDATE USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);

CREATE POLICY "Enable read for users in organization" ON notification_delivery_attempts FOR SELECT USING (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);
CREATE POLICY "Enable insert for users in organization" ON notification_delivery_attempts FOR INSERT WITH CHECK (organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid);

-- Automatically create default settings when a new organization is created
CREATE OR REPLACE FUNCTION trigger_create_default_notification_settings()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notification_settings (organization_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_organization_created_settings
  AFTER INSERT ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION trigger_create_default_notification_settings();
