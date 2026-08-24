-- Enable RLS
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_time_offs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_history ENABLE ROW LEVEL SECURITY;

-- 1. Customers RLS
CREATE POLICY "Users can view customers in their organizations" ON public.customers FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can insert customers in their organizations" ON public.customers FOR INSERT WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can update customers in their organizations" ON public.customers FOR UPDATE USING (organization_id IN (SELECT * FROM public.user_organizations())) WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));

-- 2. Branch Business Hours RLS
CREATE POLICY "Users can view branch_business_hours" ON public.branch_business_hours FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can insert branch_business_hours" ON public.branch_business_hours FOR INSERT WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can update branch_business_hours" ON public.branch_business_hours FOR UPDATE USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can delete branch_business_hours" ON public.branch_business_hours FOR DELETE USING (organization_id IN (SELECT * FROM public.user_organizations()));

-- 3. Employee Schedules RLS
CREATE POLICY "Users can view employee_schedules" ON public.employee_schedules FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can insert employee_schedules" ON public.employee_schedules FOR INSERT WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can update employee_schedules" ON public.employee_schedules FOR UPDATE USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can delete employee_schedules" ON public.employee_schedules FOR DELETE USING (organization_id IN (SELECT * FROM public.user_organizations()));

-- 4. Employee Time Offs RLS
CREATE POLICY "Users can view employee_time_offs" ON public.employee_time_offs FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can insert employee_time_offs" ON public.employee_time_offs FOR INSERT WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can update employee_time_offs" ON public.employee_time_offs FOR UPDATE USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can delete employee_time_offs" ON public.employee_time_offs FOR DELETE USING (organization_id IN (SELECT * FROM public.user_organizations()));

-- 5. Appointments RLS
CREATE POLICY "Users can view appointments" ON public.appointments FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can insert appointments" ON public.appointments FOR INSERT WITH CHECK (organization_id IN (SELECT * FROM public.user_organizations()));
CREATE POLICY "Users can update appointments" ON public.appointments FOR UPDATE USING (organization_id IN (SELECT * FROM public.user_organizations()));

-- 6. Appointment Services RLS
CREATE POLICY "Users can view appointment_services" ON public.appointment_services FOR SELECT USING (appointment_id IN (SELECT id FROM public.appointments WHERE organization_id IN (SELECT * FROM public.user_organizations())));
CREATE POLICY "Users can insert appointment_services" ON public.appointment_services FOR INSERT WITH CHECK (appointment_id IN (SELECT id FROM public.appointments WHERE organization_id IN (SELECT * FROM public.user_organizations())));

-- 7. Appointment History RLS
CREATE POLICY "Users can view appointment_history" ON public.appointment_history FOR SELECT USING (organization_id IN (SELECT * FROM public.user_organizations()));
-- No manual insert/update for history, managed by trigger securely


-- Duration Snapshot and Integrity Trigger
CREATE OR REPLACE FUNCTION public.calculate_appointment_duration()
RETURNS TRIGGER AS $$
DECLARE
    v_service_duration INTEGER;
    v_service_price DECIMAL(10, 2);
    v_service_name TEXT;
BEGIN
    -- Get service details
    SELECT duration_minutes, price, name INTO v_service_duration, v_service_price, v_service_name
    FROM public.services 
    WHERE id = NEW.service_id AND organization_id = NEW.organization_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Service not found or does not belong to the organization';
    END IF;

    -- Force server-side duration calculation
    NEW.duration_minutes := v_service_duration;
    NEW.end_time := NEW.scheduled_at + (v_service_duration || ' minutes')::interval;
    
    -- Initialize price snapshot
    IF (TG_OP = 'INSERT') THEN
        NEW.total_price := v_service_price;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Must run BEFORE validation trigger because it sets the end_time
CREATE TRIGGER trigger_1_calculate_appointment_duration
    BEFORE INSERT OR UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION public.calculate_appointment_duration();


-- Validation Trigger
CREATE OR REPLACE FUNCTION public.validate_appointment_constraints()
RETURNS TRIGGER AS $$
DECLARE
    v_branch_timezone TEXT;
    v_local_start TIMESTAMP;
    v_local_end TIMESTAMP;
    v_day_of_week INTEGER;
    v_start_time TIME;
    v_end_time TIME;
    v_business_hours_exist BOOLEAN;
    v_employee_schedule_exist BOOLEAN;
    v_time_off_exists BOOLEAN;
    v_employee_branch_exists BOOLEAN;
    v_service_branch_exists BOOLEAN;
BEGIN
    -- Cancelled/completed don't need strict time availability checks, only for active ones
    IF (NEW.status IN ('cancelled', 'completed', 'no_show')) THEN
        RETURN NEW;
    END IF;

    -- 1. Cross-tenant check for branch
    SELECT timezone INTO v_branch_timezone FROM public.branches 
    WHERE id = NEW.branch_id AND organization_id = NEW.organization_id;
    IF v_branch_timezone IS NULL THEN
        RAISE EXCEPTION 'Branch does not exist or does not belong to the organization';
    END IF;

    -- 2. Convert to local time
    v_local_start := NEW.scheduled_at AT TIME ZONE v_branch_timezone;
    v_local_end := NEW.end_time AT TIME ZONE v_branch_timezone;
    
    -- DOW: 0 is Sunday, 6 is Saturday
    v_day_of_week := EXTRACT(DOW FROM v_local_start);
    v_start_time := v_local_start::TIME;
    v_end_time := v_local_end::TIME;

    -- 3. Check Employee -> Branch relationship
    SELECT EXISTS (
        SELECT 1 FROM public.employee_branches
        WHERE employee_profile_id = NEW.employee_id AND branch_id = NEW.branch_id
    ) INTO v_employee_branch_exists;
    IF NOT v_employee_branch_exists THEN
        RAISE EXCEPTION 'Employee does not belong to the selected branch';
    END IF;

    -- 4. Check Service -> Branch relationship
    SELECT EXISTS (
        SELECT 1 FROM public.service_branches
        WHERE service_id = NEW.service_id AND branch_id = NEW.branch_id AND active = true
    ) INTO v_service_branch_exists;
    IF NOT v_service_branch_exists THEN
        RAISE EXCEPTION 'Service is not active in the selected branch';
    END IF;

    -- 5. Check business hours
    SELECT EXISTS (
        SELECT 1 FROM public.branch_business_hours
        WHERE branch_id = NEW.branch_id
          AND day_of_week = v_day_of_week
          AND open_time <= v_start_time
          AND close_time >= v_end_time
    ) INTO v_business_hours_exist;
    IF NOT v_business_hours_exist THEN
        RAISE EXCEPTION 'Appointment time is outside branch business hours';
    END IF;

    -- 6. Check employee schedule
    SELECT EXISTS (
        SELECT 1 FROM public.employee_schedules
        WHERE employee_id = NEW.employee_id
          AND day_of_week = v_day_of_week
          AND start_time <= v_start_time
          AND end_time >= v_end_time
    ) INTO v_employee_schedule_exist;
    IF NOT v_employee_schedule_exist THEN
        RAISE EXCEPTION 'Appointment time is outside employee schedule';
    END IF;

    -- 7. Check employee time offs
    SELECT EXISTS (
        SELECT 1 FROM public.employee_time_offs
        WHERE employee_id = NEW.employee_id
          AND tstzrange(start_time, end_time, '[)') && tstzrange(NEW.scheduled_at, NEW.end_time, '[)')
    ) INTO v_time_off_exists;
    IF v_time_off_exists THEN
        RAISE EXCEPTION 'Appointment overlaps with employee time off';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_2_validate_appointment_constraints
    BEFORE INSERT OR UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION public.validate_appointment_constraints();
