-- =============================================================================
-- Sprint 3 Fixup: Remove legacy overly-permissive RLS policies that conflict
-- with the tighter Sprint 3 policies
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- customers: remove old broad policies
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view customers in their organizations" ON public.customers;
DROP POLICY IF EXISTS "Users can insert customers in their organizations" ON public.customers;
DROP POLICY IF EXISTS "Users can update customers in their organizations" ON public.customers;
DROP POLICY IF EXISTS "Users can delete customers in their organizations" ON public.customers;

-- ─────────────────────────────────────────────────────────────────────────────
-- employee_time_offs: remove old broad policies
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view employee_time_offs" ON public.employee_time_offs;
DROP POLICY IF EXISTS "Users can insert employee_time_offs" ON public.employee_time_offs;
DROP POLICY IF EXISTS "Users can update employee_time_offs" ON public.employee_time_offs;
DROP POLICY IF EXISTS "Users can delete employee_time_offs" ON public.employee_time_offs;
