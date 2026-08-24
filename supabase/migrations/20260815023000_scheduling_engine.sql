-- Create btree_gist extension for EXCLUDE constraints on tstzrange
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Customers (MVP CRM)
CREATE TABLE public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT,
    normalized_phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_customers_organization_id ON public.customers(organization_id);

-- 2. Branches: Add timezone (Already added in previous sprint)

-- 3. Branch Business Hours
-- Represented as local recurring time (0 = Sunday, 6 = Saturday)
CREATE TABLE public.branch_business_hours (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_business_hours CHECK (open_time < close_time),
    UNIQUE (branch_id, day_of_week)
);

-- 4. Employee Schedules
-- Represented as local recurring time
CREATE TABLE public.employee_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_schedule_hours CHECK (start_time < end_time)
);
CREATE INDEX idx_employee_schedules_employee_id ON public.employee_schedules(employee_id);

-- 5. Employee Time Offs
-- Represented as absolute UTC timestamptz (e.g. specific dates like Dec 25)
CREATE TABLE public.employee_time_offs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT valid_time_off CHECK (start_time < end_time)
);
CREATE INDEX idx_employee_time_offs_employee_id ON public.employee_time_offs(employee_id);

-- 6. Appointments
-- Type for appointment status
CREATE TYPE appointment_status AS ENUM (
    'scheduled',
    'confirmed',
    'checked_in',
    'in_progress',
    'completed',
    'cancelled',
    'no_show'
);

CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES public.employee_profiles(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    
    -- Snapshot of customer data at time of booking
    client_name TEXT NOT NULL,
    client_phone TEXT,
    
    status appointment_status NOT NULL DEFAULT 'scheduled',
    
    scheduled_at TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL,
    
    -- Snapshots of financial data
    total_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    
    -- Tracking
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    
    -- Strict Temporal Integrity
    CONSTRAINT duration_positive CHECK (duration_minutes > 0),
    CONSTRAINT valid_time_range CHECK (end_time > scheduled_at),
    
    -- Double Booking Prevention (Race Condition quality gate)
    -- Range is semi-open [) so 09:00-10:00 and 10:00-11:00 don't overlap
    CONSTRAINT prevent_double_booking EXCLUDE USING GIST (
        employee_id WITH =,
        tstzrange(scheduled_at, end_time, '[)') WITH &&
    ) WHERE (status IN ('scheduled', 'confirmed', 'checked_in', 'in_progress'))
);

CREATE INDEX idx_appointments_org_branch ON public.appointments(organization_id, branch_id);
CREATE INDEX idx_appointments_employee_date ON public.appointments(employee_id, scheduled_at);
CREATE INDEX idx_appointments_customer ON public.appointments(customer_id);

-- 7. Appointment Services (Kept for 1:N expansion, but service_id is in appointments for MVP constraints)
CREATE TABLE public.appointment_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
    
    -- Snapshots
    service_name TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_appointment_services_appointment_id ON public.appointment_services(appointment_id);

-- 8. Appointment History
-- Append-only audit log
CREATE TABLE public.appointment_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    previous_status appointment_status,
    new_status appointment_status NOT NULL,
    changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    notes TEXT
);
CREATE INDEX idx_appointment_history_appointment_id ON public.appointment_history(appointment_id);

-- Trigger for updated_at timestamps
CREATE TRIGGER set_timestamp_customers BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER set_timestamp_branch_business_hours BEFORE UPDATE ON public.branch_business_hours FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER set_timestamp_employee_schedules BEFORE UPDATE ON public.employee_schedules FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER set_timestamp_employee_time_offs BEFORE UPDATE ON public.employee_time_offs FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER set_timestamp_appointments BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();
CREATE TRIGGER set_timestamp_appointment_services BEFORE UPDATE ON public.appointment_services FOR EACH ROW EXECUTE FUNCTION public.update_modified_column();

-- History Trigger Function
CREATE OR REPLACE FUNCTION public.log_appointment_history()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        INSERT INTO public.appointment_history (appointment_id, organization_id, previous_status, new_status, changed_by)
        VALUES (NEW.id, NEW.organization_id, NULL, NEW.status, auth.uid());
    ELSIF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO public.appointment_history (appointment_id, organization_id, previous_status, new_status, changed_by)
        VALUES (NEW.id, NEW.organization_id, OLD.status, NEW.status, auth.uid());
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_appointment_history
    AFTER INSERT OR UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION public.log_appointment_history();
