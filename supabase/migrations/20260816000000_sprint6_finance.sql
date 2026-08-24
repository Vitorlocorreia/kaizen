-- =============================================================================
-- SPRINT 6: Financeiro Operacional & Comissões
-- =============================================================================

-- 1. Enums and Types
CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'refunded');
CREATE TYPE public.payment_method AS ENUM ('cash', 'pix', 'credit', 'debit');
CREATE TYPE public.transaction_type AS ENUM ('payment', 'refund');
CREATE TYPE public.cash_register_status AS ENUM ('open', 'closed');
CREATE TYPE public.commission_status AS ENUM ('pending', 'paid', 'cancelled', 'reversal');

-- 2. Modify Appointments
ALTER TABLE public.appointments
  ADD COLUMN discount_cents INTEGER NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
  ADD COLUMN addition_cents INTEGER NOT NULL DEFAULT 0 CHECK (addition_cents >= 0),
  ADD COLUMN final_price_cents INTEGER NOT NULL DEFAULT 0 CHECK (final_price_cents >= 0),
  ADD COLUMN payment_status public.payment_status NOT NULL DEFAULT 'pending';

-- Initialize final_price_cents with price_cents for existing
UPDATE public.appointments SET final_price_cents = price_cents;

-- 3. Cash Registers
CREATE TABLE public.cash_registers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    opened_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    closed_by UUID REFERENCES auth.users(id) ON DELETE RESTRICT,
    opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    closed_at TIMESTAMPTZ,
    initial_cash_cents INTEGER NOT NULL DEFAULT 0 CHECK (initial_cash_cents >= 0),
    expected_cash_cents INTEGER NOT NULL DEFAULT 0 CHECK (expected_cash_cents >= 0),
    actual_cash_cents INTEGER CHECK (actual_cash_cents >= 0),
    status public.cash_register_status NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Exactly 1 open cash register per branch
CREATE UNIQUE INDEX idx_cash_registers_one_open_per_branch 
ON public.cash_registers(branch_id) 
WHERE status = 'open';

-- 4. Transactions Ledger
CREATE TABLE public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    cash_register_id UUID REFERENCES public.cash_registers(id) ON DELETE RESTRICT,
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    type public.transaction_type NOT NULL,
    payment_method public.payment_method NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0), -- Allow 0 for 100% discount
    refunded_transaction_id UUID REFERENCES public.transactions(id) ON DELETE RESTRICT,
    created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_transactions_appointment ON public.transactions(appointment_id);
CREATE INDEX idx_transactions_cash_register ON public.transactions(cash_register_id);

-- Append-only trigger for transactions
CREATE OR REPLACE FUNCTION prevent_transaction_mutations()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Transactions ledger is append-only. UPDATE and DELETE are not allowed.';
END;
$$;

CREATE TRIGGER trg_append_only_transactions
BEFORE UPDATE OR DELETE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION prevent_transaction_mutations();

-- 5. Commission Rules
CREATE TABLE public.employee_commission_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    employee_profile_id UUID NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
    commission_percentage DECIMAL(5,2) NOT NULL CHECK (commission_percentage >= 0 AND commission_percentage <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure only one rule per (employee, service) or one default rule per employee
CREATE UNIQUE INDEX idx_unique_employee_service_rule 
ON public.employee_commission_rules(employee_profile_id, service_id) 
WHERE service_id IS NOT NULL;

CREATE UNIQUE INDEX idx_unique_employee_default_rule 
ON public.employee_commission_rules(employee_profile_id) 
WHERE service_id IS NULL;

-- 6. Generated Commissions
CREATE TABLE public.commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    employee_profile_id UUID NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    transaction_id UUID REFERENCES public.transactions(id) ON DELETE RESTRICT,
    base_amount_cents INTEGER NOT NULL CHECK (base_amount_cents >= 0),
    commission_percentage DECIMAL(5,2) NOT NULL CHECK (commission_percentage >= 0),
    amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
    status public.commission_status NOT NULL DEFAULT 'pending',
    type VARCHAR(20) NOT NULL DEFAULT 'commission' CHECK (type IN ('commission', 'reversal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cannot have two commissions of the same type for the same appointment and employee
CREATE UNIQUE INDEX idx_commissions_one_per_appointment 
ON public.commissions(appointment_id, employee_profile_id, type);

-- 7. Update CRM Metrics Logic
-- Remove total_revenue calculation from appointment completion
CREATE OR REPLACE FUNCTION update_customer_metrics_on_completion()
  RETURNS TRIGGER LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.status != 'completed' AND NEW.status = 'completed' THEN
    IF NEW.customer_id IS NOT NULL THEN
      UPDATE public.customers
      SET
        total_visits = total_visits + 1,
        last_visit_date = GREATEST(last_visit_date, NEW.scheduled_at)
      WHERE id = NEW.customer_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Add CRM total_revenue calculation to transactions
CREATE OR REPLACE FUNCTION update_customer_revenue_from_transaction()
  RETURNS TRIGGER LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.customer_id IS NOT NULL THEN
    IF NEW.type = 'payment' THEN
      UPDATE public.customers SET total_revenue = total_revenue + NEW.amount_cents WHERE id = NEW.customer_id;
    ELSIF NEW.type = 'refund' THEN
      UPDATE public.customers SET total_revenue = total_revenue - NEW.amount_cents WHERE id = NEW.customer_id;
    END IF;
  END IF;
  
  -- If it's a cash transaction, update the expected_cash_cents of the cash register
  IF NEW.cash_register_id IS NOT NULL AND NEW.payment_method = 'cash' THEN
    IF NEW.type = 'payment' THEN
      UPDATE public.cash_registers SET expected_cash_cents = expected_cash_cents + NEW.amount_cents WHERE id = NEW.cash_register_id;
    ELSIF NEW.type = 'refund' THEN
      UPDATE public.cash_registers SET expected_cash_cents = expected_cash_cents - NEW.amount_cents WHERE id = NEW.cash_register_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_customer_revenue
  AFTER INSERT ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION update_customer_revenue_from_transaction();


-- 8. Checkout RPC (Quality Gate ACID)
CREATE OR REPLACE FUNCTION process_appointment_checkout(
    p_appointment_id UUID,
    p_discount_cents INTEGER,
    p_addition_cents INTEGER,
    p_payment_method public.payment_method,
    p_user_id UUID
)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE
    v_appt public.appointments%ROWTYPE;
    v_branch public.branches%ROWTYPE;
    v_cash_register public.cash_registers%ROWTYPE;
    v_final_price INTEGER;
    v_transaction_id UUID;
    v_commission_perc DECIMAL(5,2);
    v_commission_amount INTEGER;
BEGIN
    -- 1. Lock and Load Appointment
    SELECT * INTO v_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found';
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

    -- Insert commission even if 0, to maintain traceability, or only if > 0. User said "sem regra -> 0%".
    -- Let's insert it if percentage > 0 or amount > 0, to track what was used. Let's insert always to track the snapshot.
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


-- 9. Refund RPC
CREATE OR REPLACE FUNCTION process_appointment_refund(
    p_appointment_id UUID,
    p_user_id UUID
)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE
    v_appt public.appointments%ROWTYPE;
    v_tx public.transactions%ROWTYPE;
    v_cash_register public.cash_registers%ROWTYPE;
    v_new_tx_id UUID;
BEGIN
    -- 1. Lock and Load Appointment
    SELECT * INTO v_appt FROM public.appointments WHERE id = p_appointment_id FOR UPDATE;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found';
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
    -- For pending commissions -> cancel
    UPDATE public.commissions
    SET status = 'cancelled', updated_at = now()
    WHERE appointment_id = p_appointment_id AND status = 'pending' AND type = 'commission';

    -- For paid commissions -> create reversal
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
