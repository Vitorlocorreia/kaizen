-- =============================================================================
-- SPRINT 5 FIX: Update calculate_appointment_duration trigger to use price_cents
-- This fixes the DB trigger that still referenced the old total_price column
-- =============================================================================
CREATE OR REPLACE FUNCTION calculate_appointment_duration()
  RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_service_duration INTEGER;
    v_service_price INTEGER;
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
    
    -- Initialize price snapshot (price is already in cents in services table)
    IF (TG_OP = 'INSERT') THEN
        NEW.price_cents := v_service_price;
    END IF;

    RETURN NEW;
END;
$$;
