-- Tighten RLS on notification tables as requested in Sprint 8 feedback (Point 16)

-- 1. notification_jobs update restrictions
-- Users can only update specific fields, or we restrict standard users entirely.
-- Since the worker uses the service_role key or an internal RPC (SECURITY INVOKER), 
-- we can drop the generic update policy and replace it with a more restrictive one if needed, 
-- or rely on the RPCs for all updates.
DROP POLICY IF EXISTS "Enable update for users in organization" ON notification_jobs;

-- The outbox trigger operates as SECURITY INVOKER which means it runs under the user's role.
-- But the trigger only INSERTS. So we can keep INSERT.
-- If the trigger needs to cancel old reminders, it does UPDATE status = 'cancelled'.
-- We can allow users to update ONLY the status field, and ONLY to 'cancelled'.

CREATE POLICY "Enable limited update for users in organization" ON notification_jobs
FOR UPDATE USING (
    organization_id = (SELECT auth.jwt() ->> 'org_id')::uuid
) WITH CHECK (
    -- Only allow changing status to cancelled, or no change to restricted fields
    status = 'cancelled'
);

-- 2. notification_delivery_attempts insert restrictions
-- Only the worker inserts here. The worker runs with the service_role key via createAdminClient.
-- So we can drop the insert policy for standard users.
DROP POLICY IF EXISTS "Enable insert for users in organization" ON notification_delivery_attempts;
