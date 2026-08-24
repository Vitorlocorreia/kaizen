DROP POLICY IF EXISTS ""customers_select"" ON customers;
CREATE POLICY ""customers_select"" ON customers FOR SELECT
  USING (
    -- Staff roles: owner / manager / receptionist
    user_role_in_org(organization_id) IN ('owner', 'manager', 'receptionist')
    OR
    -- Employees: only customers who appear in their own appointments
    (
      user_role_in_org(organization_id) = 'professional'
      AND id IN (
        SELECT a.customer_id
        FROM public.appointments a
        JOIN public.employee_profiles ep ON ep.id = a.employee_id
        WHERE ep.user_id = auth.uid()
          AND a.customer_id IS NOT NULL
      )
    )
  );
