-- =============================================================================
-- SPRINT 6: Financeiro Operacional - RLS & Security Definer
-- =============================================================================

-- 1. Create Private Schema (if not exists)
CREATE SCHEMA IF NOT EXISTS private;

-- Grant usage just in case, though it shouldn't be accessible to public/anon
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT USAGE ON SCHEMA private TO service_role;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon;

-- =============================================================================
-- 2. Security Definer Helpers (Private Schema)
-- =============================================================================

-- Helper: Verify if employee profile belongs to the authenticated user
CREATE OR REPLACE FUNCTION private.is_own_employee_profile(p_ep_id UUID)
  RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.employee_profiles 
    WHERE id = p_ep_id AND user_id = auth.uid()
  );
$$;

-- Helper: Verify if user can access a specific branch based on actual assignment
CREATE OR REPLACE FUNCTION private.can_access_branch(p_branch_id UUID)
  RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = ''
AS $$
DECLARE
  v_role TEXT;
  v_org_id UUID;
BEGIN
  -- Discover branch organization
  SELECT organization_id INTO v_org_id FROM public.branches WHERE id = p_branch_id;
  IF v_org_id IS NULL THEN RETURN FALSE; END IF;
  
  -- Discover user role in that organization
  SELECT role::TEXT INTO v_role FROM public.organization_members 
  WHERE organization_id = v_org_id AND user_id = auth.uid() LIMIT 1;
  
  -- Owners have full access to all branches in their organization
  IF v_role = 'owner' THEN RETURN TRUE; END IF;
  
  -- For Manager/Receptionist/Professional, verify explicit branch assignment
  RETURN EXISTS (
    SELECT 1 FROM public.employee_branches eb
    JOIN public.employee_profiles ep ON ep.id = eb.employee_profile_id
    WHERE eb.branch_id = p_branch_id AND ep.user_id = auth.uid()
  );
END;
$$;

-- Helper: Verify if user has operational cash register rights (Owner/Manager/Receptionist + Branch Access)
CREATE OR REPLACE FUNCTION private.can_operate_cash_register(p_branch_id UUID)
  RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = ''
AS $$
DECLARE
  v_role TEXT;
  v_org_id UUID;
BEGIN
  SELECT organization_id INTO v_org_id FROM public.branches WHERE id = p_branch_id;
  
  SELECT role::TEXT INTO v_role FROM public.organization_members 
  WHERE organization_id = v_org_id AND user_id = auth.uid() LIMIT 1;
  
  IF v_role IN ('owner', 'manager', 'receptionist') THEN
    RETURN private.can_access_branch(p_branch_id);
  END IF;
  
  RETURN FALSE;
END;
$$;

-- Helper: Verify if user has financial management rights (Owner/Manager + Branch Access)
CREATE OR REPLACE FUNCTION private.can_manage_finance(p_branch_id UUID)
  RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = ''
AS $$
DECLARE
  v_role TEXT;
  v_org_id UUID;
BEGIN
  SELECT organization_id INTO v_org_id FROM public.branches WHERE id = p_branch_id;
  
  SELECT role::TEXT INTO v_role FROM public.organization_members 
  WHERE organization_id = v_org_id AND user_id = auth.uid() LIMIT 1;
  
  IF v_role IN ('owner', 'manager') THEN
    RETURN private.can_access_branch(p_branch_id);
  END IF;
  
  RETURN FALSE;
END;
$$;

-- Helper: Manager can manage rule if they have branch overlap with the target employee
CREATE OR REPLACE FUNCTION private.can_manage_employee_profile(p_ep_id UUID)
  RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = ''
AS $$
DECLARE
  v_role TEXT;
  v_org_id UUID;
BEGIN
  SELECT organization_id INTO v_org_id FROM public.employee_profiles WHERE id = p_ep_id;
  
  SELECT role::TEXT INTO v_role FROM public.organization_members 
  WHERE organization_id = v_org_id AND user_id = auth.uid() LIMIT 1;
  
  IF v_role = 'owner' THEN RETURN TRUE; END IF;
  
  IF v_role = 'manager' THEN
    -- Check if manager and the target employee share any branch
    RETURN EXISTS (
      SELECT 1 
      FROM public.employee_branches eb_target
      JOIN public.employee_branches eb_manager ON eb_manager.branch_id = eb_target.branch_id
      JOIN public.employee_profiles ep_manager ON ep_manager.id = eb_manager.employee_profile_id
      WHERE eb_target.employee_profile_id = p_ep_id 
        AND ep_manager.user_id = auth.uid()
    );
  END IF;
  
  RETURN FALSE;
END;
$$;

-- =============================================================================
-- 3. Business RPCs (Cash Registers, Checkout, Refund)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.open_cash_register(
  p_branch_id UUID, p_initial_cash_cents INTEGER
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_org_id UUID;
  v_cr_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Verify operational rights
  IF NOT private.can_operate_cash_register(p_branch_id) THEN
    RAISE EXCEPTION 'Unauthorized: insufficient role to operate cash register in this branch';
  END IF;

  SELECT organization_id INTO v_org_id FROM public.branches WHERE id = p_branch_id;

  INSERT INTO public.cash_registers (
    organization_id, branch_id, opened_by, initial_cash_cents, expected_cash_cents, status
  ) VALUES (
    v_org_id, p_branch_id, v_user_id, p_initial_cash_cents, p_initial_cash_cents, 'open'
  ) RETURNING id INTO v_cr_id;

  RETURN jsonb_build_object('success', true, 'cash_register_id', v_cr_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.close_cash_register(
  p_branch_id UUID, p_actual_cash_cents INTEGER
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_cr_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Verify operational rights
  IF NOT private.can_operate_cash_register(p_branch_id) THEN
    RAISE EXCEPTION 'Unauthorized: insufficient role to operate cash register in this branch';
  END IF;

  SELECT id INTO v_cr_id FROM public.cash_registers 
  WHERE branch_id = p_branch_id AND status = 'open' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No open cash register found for this branch';
  END IF;

  UPDATE public.cash_registers
  SET 
    status = 'closed',
    closed_at = now(),
    closed_by = v_user_id,
    actual_cash_cents = p_actual_cash_cents,
    updated_at = now()
  WHERE id = v_cr_id;

  RETURN jsonb_build_object('success', true, 'cash_register_id', v_cr_id);
END;
$$;

-- Convert existing Checkout to SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.process_appointment_checkout(
    p_appointment_id UUID,
    p_discount_cents INTEGER,
    p_addition_cents INTEGER,
    p_payment_method public.payment_method,
    p_user_id UUID
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_appt public.appointments%ROWTYPE;
    v_cash_register public.cash_registers%ROWTYPE;
    v_final_price INTEGER;
    v_transaction_id UUID;
    v_commission_perc DECIMAL(5,2);
    v_commission_amount INTEGER;
BEGIN
    -- Only auth.uid() can execute on their behalf, p_user_id param must match
    -- service_role bypasses this check (used in E2E tests and internal jobs)
    IF current_setting('request.jwt.claims', true)::jsonb->>'role' != 'service_role' THEN
        IF auth.uid() IS NULL OR auth.uid() != p_user_id THEN
            RAISE EXCEPTION 'Unauthorized execution';
        END IF;
    END IF;

    -- 1. Lock and Load Appointment
    SELECT * INTO v_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found';
    END IF;

    -- SECURITY GATE
    IF current_setting('request.jwt.claims', true)::jsonb->>'role' != 'service_role' THEN
        IF NOT private.can_operate_cash_register(v_appt.branch_id) THEN
            RAISE EXCEPTION 'Unauthorized: insufficient role to checkout in this branch';
        END IF;
    END IF;
    
    IF v_appt.payment_status = 'paid' OR v_appt.status = 'completed' THEN
        RAISE EXCEPTION 'Appointment is already paid or completed';
    END IF;

    -- 2. Validate final price
    v_final_price := v_appt.price_cents - p_discount_cents + p_addition_cents;
    IF v_final_price < 0 THEN
        RAISE EXCEPTION 'Final price cannot be negative';
    END IF;

    -- 3. Check for open cash register
    SELECT * INTO v_cash_register FROM public.cash_registers 
    WHERE branch_id = v_appt.branch_id AND status = 'open' FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No open cash register found for this branch';
    END IF;

    -- 4. Update Appointment
    UPDATE public.appointments
    SET 
        discount_cents = p_discount_cents,
        addition_cents = p_addition_cents,
        final_price_cents = v_final_price,
        payment_status = 'paid',
        status = 'completed',
        updated_at = now()
    WHERE id = p_appointment_id;

    -- 5. Insert Transaction
    INSERT INTO public.transactions (
        organization_id, branch_id, cash_register_id, appointment_id, customer_id, 
        type, payment_method, amount_cents, created_by
    ) VALUES (
        v_appt.organization_id, v_appt.branch_id, v_cash_register.id, p_appointment_id, v_appt.customer_id,
        'payment', p_payment_method, v_final_price, p_user_id
    ) RETURNING id INTO v_transaction_id;

    -- 6. Calculate Commission
    SELECT commission_percentage INTO v_commission_perc
    FROM public.employee_commission_rules
    WHERE employee_profile_id = v_appt.employee_id AND service_id = v_appt.service_id;

    IF v_commission_perc IS NULL THEN
        SELECT commission_percentage INTO v_commission_perc
        FROM public.employee_commission_rules
        WHERE employee_profile_id = v_appt.employee_id AND service_id IS NULL;
    END IF;

    IF v_commission_perc IS NULL THEN
        v_commission_perc := 0;
    END IF;

    v_commission_amount := ROUND((v_final_price * v_commission_perc) / 100.0);

    INSERT INTO public.commissions (
        organization_id, branch_id, employee_profile_id, appointment_id, transaction_id,
        base_amount_cents, commission_percentage, amount_cents, status, type
    ) VALUES (
        v_appt.organization_id, v_appt.branch_id, v_appt.employee_id, p_appointment_id, v_transaction_id,
        v_final_price, v_commission_perc, v_commission_amount, 'pending', 'commission'
    );

    RETURN jsonb_build_object('success', true, 'transaction_id', v_transaction_id, 'final_price_cents', v_final_price);
END;
$$;


-- Convert existing Refund to SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.process_appointment_refund(
    p_appointment_id UUID,
    p_user_id UUID
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_appt public.appointments%ROWTYPE;
    v_tx public.transactions%ROWTYPE;
    v_cash_register public.cash_registers%ROWTYPE;
    v_new_tx_id UUID;
BEGIN
    IF current_setting('request.jwt.claims', true)::jsonb->>'role' != 'service_role' THEN
        IF auth.uid() IS NULL OR auth.uid() != p_user_id THEN
            RAISE EXCEPTION 'Unauthorized execution';
        END IF;
    END IF;

    -- 1. Lock and Load Appointment
    SELECT * INTO v_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found';
    END IF;

    -- SECURITY GATE
    IF current_setting('request.jwt.claims', true)::jsonb->>'role' != 'service_role' THEN
        IF NOT private.can_operate_cash_register(v_appt.branch_id) THEN
            RAISE EXCEPTION 'Unauthorized: insufficient role to refund in this branch';
        END IF;
    END IF;
    
    IF v_appt.payment_status = 'refunded' THEN
        RAISE EXCEPTION 'Appointment is already refunded';
    END IF;

    IF v_appt.payment_status != 'paid' THEN
        RAISE EXCEPTION 'Cannot refund an appointment that is not paid';
    END IF;

    -- 2. Find original payment transaction
    SELECT * INTO v_tx FROM public.transactions 
    WHERE appointment_id = p_appointment_id AND type = 'payment' LIMIT 1;

    -- 3. Check for open cash register
    SELECT * INTO v_cash_register FROM public.cash_registers 
    WHERE branch_id = v_appt.branch_id AND status = 'open' FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No open cash register found for this branch';
    END IF;

    -- 4. Update Appointment
    UPDATE public.appointments
    SET payment_status = 'refunded', updated_at = now()
    WHERE id = p_appointment_id;

    -- 5. Insert Refund Transaction
    IF v_tx.id IS NOT NULL THEN
        INSERT INTO public.transactions (
            organization_id, branch_id, cash_register_id, appointment_id, customer_id, 
            type, payment_method, amount_cents, refunded_transaction_id, created_by
        ) VALUES (
            v_appt.organization_id, v_appt.branch_id, v_cash_register.id, p_appointment_id, v_appt.customer_id,
            'refund', v_tx.payment_method, v_tx.amount_cents, v_tx.id, p_user_id
        ) RETURNING id INTO v_new_tx_id;
    END IF;

    -- 6. Handle Commissions
    UPDATE public.commissions
    SET status = 'cancelled', updated_at = now()
    WHERE appointment_id = p_appointment_id AND status = 'pending' AND type = 'commission';

    INSERT INTO public.commissions (
        organization_id, branch_id, employee_profile_id, appointment_id, transaction_id,
        base_amount_cents, commission_percentage, amount_cents, status, type
    )
    SELECT 
        organization_id, branch_id, employee_profile_id, appointment_id, v_new_tx_id,
        base_amount_cents, commission_percentage, amount_cents, 'pending', 'reversal'
    FROM public.commissions
    WHERE appointment_id = p_appointment_id AND status = 'paid' AND type = 'commission';

    RETURN jsonb_build_object('success', true, 'refund_transaction_id', v_new_tx_id);
END;
$$;


-- =============================================================================
-- 4. Function GRANTS and REVOKES
-- =============================================================================

REVOKE ALL ON FUNCTION public.process_appointment_checkout(UUID, INTEGER, INTEGER, public.payment_method, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.process_appointment_checkout(UUID, INTEGER, INTEGER, public.payment_method, UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.process_appointment_checkout(UUID, INTEGER, INTEGER, public.payment_method, UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.process_appointment_refund(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.process_appointment_refund(UUID, UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.process_appointment_refund(UUID, UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.open_cash_register(UUID, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.open_cash_register(UUID, INTEGER) FROM anon;
GRANT EXECUTE ON FUNCTION public.open_cash_register(UUID, INTEGER) TO authenticated;

REVOKE ALL ON FUNCTION public.close_cash_register(UUID, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.close_cash_register(UUID, INTEGER) FROM anon;
GRANT EXECUTE ON FUNCTION public.close_cash_register(UUID, INTEGER) TO authenticated;


-- =============================================================================
-- 5. Table GRANTS setup
-- =============================================================================

-- Revoke everything generic
REVOKE ALL ON public.cash_registers FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.transactions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.commissions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.employee_commission_rules FROM PUBLIC, anon, authenticated;

-- Grant precisely what is needed to authenticated
GRANT SELECT ON public.cash_registers TO authenticated;
GRANT SELECT ON public.transactions TO authenticated;
GRANT SELECT ON public.commissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.employee_commission_rules TO authenticated;


-- =============================================================================
-- 6. Row Level Security Policies
-- =============================================================================

ALTER TABLE public.cash_registers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_commission_rules ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Cash Registers
-- -----------------------------------------------------------------------------
-- SELECT: Only operational roles with explicit branch access
CREATE POLICY "cr_select" ON public.cash_registers FOR SELECT
  USING ( (SELECT private.can_operate_cash_register(branch_id)) );

-- INSERT, UPDATE, DELETE completely blocked for authenticated (No policies means denied)

-- -----------------------------------------------------------------------------
-- Transactions
-- -----------------------------------------------------------------------------
-- SELECT: Only operational roles with explicit branch access
CREATE POLICY "tx_select" ON public.transactions FOR SELECT
  USING ( (SELECT private.can_operate_cash_register(branch_id)) );

-- INSERT, UPDATE, DELETE completely blocked for authenticated

-- -----------------------------------------------------------------------------
-- Commissions
-- -----------------------------------------------------------------------------
-- SELECT: Finance managers OR the professional themselves
CREATE POLICY "comm_select" ON public.commissions FOR SELECT
  USING (
    (SELECT private.can_manage_finance(branch_id))
    OR 
    (SELECT private.is_own_employee_profile(employee_profile_id))
  );

-- INSERT, UPDATE, DELETE completely blocked for authenticated

-- -----------------------------------------------------------------------------
-- Employee Commission Rules
-- -----------------------------------------------------------------------------
-- SELECT: Finance managers (with overlapping branch) OR the professional themselves
CREATE POLICY "ecr_select" ON public.employee_commission_rules FOR SELECT
  USING (
    (SELECT private.can_manage_employee_profile(employee_profile_id))
    OR 
    (SELECT private.is_own_employee_profile(employee_profile_id))
  );

-- INSERT: Finance managers
CREATE POLICY "ecr_insert" ON public.employee_commission_rules FOR INSERT
  WITH CHECK (
    (SELECT private.can_manage_employee_profile(employee_profile_id))
  );

-- UPDATE: Finance managers
CREATE POLICY "ecr_update" ON public.employee_commission_rules FOR UPDATE
  USING (
    (SELECT private.can_manage_employee_profile(employee_profile_id))
  )
  WITH CHECK (
    (SELECT private.can_manage_employee_profile(employee_profile_id))
  );

-- DELETE: Finance managers
CREATE POLICY "ecr_delete" ON public.employee_commission_rules FOR DELETE
  USING (
    (SELECT private.can_manage_employee_profile(employee_profile_id))
  );
