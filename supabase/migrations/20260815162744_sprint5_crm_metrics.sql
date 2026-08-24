-- =============================================================================
-- SPRINT 5: CRM Retention, Segmentation, and Reactivation
-- =============================================================================

-- 1. Fix `appointments` price column
-- In previous sprints, total_price was DECIMAL(10,2). We want it to be price_cents (INTEGER).
ALTER TABLE public.appointments
  ADD COLUMN price_cents INTEGER NOT NULL DEFAULT 0;

-- Backfill from total_price (assuming it was used as integer in JS but stored as DECIMAL)
UPDATE public.appointments
SET price_cents = CAST(total_price AS INTEGER);

-- Drop old column
ALTER TABLE public.appointments
  DROP COLUMN total_price;

-- 2. Add CRM Metrics to Customers
ALTER TABLE public.customers
  ADD COLUMN total_visits INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN total_revenue INTEGER NOT NULL DEFAULT 0, -- Cents
  ADD COLUMN last_visit_date TIMESTAMPTZ,
  ADD COLUMN last_reactivation_at TIMESTAMPTZ;

-- 3. Create Trigger to prevent reverting completed appointments
CREATE OR REPLACE FUNCTION prevent_completed_reversion()
  RETURNS TRIGGER LANGUAGE plpgsql
AS $$
BEGIN
  -- A completed appointment cannot be freely reverted to another status
  -- (Any administrative correction should be done carefully or via specific endpoints/functions,
  -- but for this MVP, we hard-block it at the DB level to ensure metric integrity).
  IF OLD.status = 'completed' AND NEW.status != 'completed' THEN
    RAISE EXCEPTION 'A completed appointment cannot revert its status. Administrative corrections must be handled separately.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_completed_reversion
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION prevent_completed_reversion();

-- 4. Create Trigger to increment CRM metrics on completion
CREATE OR REPLACE FUNCTION update_customer_metrics_on_completion()
  RETURNS TRIGGER LANGUAGE plpgsql
AS $$
BEGIN
  -- Only trigger when an appointment transitions TO completed
  IF OLD.status != 'completed' AND NEW.status = 'completed' THEN
    
    -- Ensure the appointment has an associated customer master record
    IF NEW.customer_id IS NOT NULL THEN
      UPDATE public.customers
      SET
        total_visits = total_visits + 1,
        total_revenue = total_revenue + NEW.price_cents,
        -- Update last_visit_date only if it's the newest one
        last_visit_date = GREATEST(last_visit_date, NEW.scheduled_at)
      WHERE id = NEW.customer_id;
    END IF;

  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_customer_metrics
  AFTER UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION update_customer_metrics_on_completion();
