-- 1. Create a function to enqueue notifications automatically
CREATE OR REPLACE FUNCTION trigger_enqueue_appointment_notifications()
RETURNS TRIGGER AS $$
DECLARE
    v_branch_name TEXT;
    v_service_name TEXT;
    v_professional_name TEXT;
    v_org_timezone TEXT;
    v_settings RECORD;
    
    v_confirmation_template TEXT;
    v_reminder_template TEXT;
    v_cancel_template TEXT;
    v_reschedule_template TEXT;

    v_rendered_confirmation TEXT;
    v_rendered_reminder TEXT;
    v_rendered_cancel TEXT;
    v_rendered_reschedule TEXT;

    v_formatted_date TEXT;
    v_formatted_time TEXT;
    v_manage_url TEXT;

    v_reminder_time TIMESTAMPTZ;
BEGIN
    -- Only proceed if client has a phone number
    IF NEW.client_phone IS NULL OR NEW.client_phone = '' THEN
        RETURN NEW;
    END IF;

    -- Fetch Context
    SELECT name, timezone INTO v_branch_name, v_org_timezone FROM public.branches WHERE id = NEW.branch_id;
    SELECT name INTO v_service_name FROM public.services WHERE id = NEW.service_id;
    SELECT name INTO v_professional_name FROM public.employee_profiles WHERE id = NEW.employee_id;

    -- Fetch Settings
    SELECT * INTO v_settings FROM public.notification_settings WHERE organization_id = NEW.organization_id;
    IF v_settings IS NULL THEN
        RETURN NEW;
    END IF;

    -- Calculate Local Time
    -- Note: PostgreSQL AT TIME ZONE correctly applies offsets
    v_formatted_date := to_char(NEW.scheduled_at AT TIME ZONE v_org_timezone, 'DD/MM/YYYY');
    v_formatted_time := to_char(NEW.scheduled_at AT TIME ZONE v_org_timezone, 'HH24:MI');
    v_manage_url := 'https://kaizen.com/booking/' || NEW.id; -- Mock URL for MVP

    -- Common replace logic (simulated by multiple REPLACE calls)
    -- This inline rendering is MVP. In production, we could just enqueue the payload and let the worker render it
    -- but user requested: "notification_job deve preservar: rendered_content" at queue time!

    -- CASE: NEW APPOINTMENT (INSERT)
    IF TG_OP = 'INSERT' THEN
        -- 1. Booking Confirmation
        IF v_settings.booking_confirmation_enabled THEN
            SELECT content INTO v_confirmation_template FROM public.notification_templates 
            WHERE organization_id = NEW.organization_id AND event_type = 'appointment.created' AND is_active = true LIMIT 1;

            IF v_confirmation_template IS NOT NULL THEN
                v_rendered_confirmation := v_confirmation_template;
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{customer_name}}', NEW.client_name);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{branch_name}}', v_branch_name);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{service_name}}', v_service_name);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{professional_name}}', v_professional_name);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{appointment_date}}', v_formatted_date);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{appointment_time}}', v_formatted_time);
                v_rendered_confirmation := replace(v_rendered_confirmation, '{{manage_booking_url}}', v_manage_url);

                INSERT INTO public.notification_jobs (
                    organization_id, event_type, channel, appointment_id, customer_id, recipient, rendered_content, scheduled_for, idempotency_key
                ) VALUES (
                    NEW.organization_id, 'appointment.created', 'whatsapp', NEW.id, NEW.customer_id, NEW.client_phone, v_rendered_confirmation, NOW(), 'appointment_created:' || NEW.id || ':whatsapp'
                ) ON CONFLICT DO NOTHING;
            END IF;
        END IF;

        -- 2. Appointment Reminder
        IF v_settings.appointment_reminder_enabled THEN
            v_reminder_time := NEW.scheduled_at - (v_settings.appointment_reminder_hours || ' hours')::INTERVAL;
            
            -- Only schedule if it's in the future
            IF v_reminder_time > NOW() THEN
                SELECT content INTO v_reminder_template FROM public.notification_templates 
                WHERE organization_id = NEW.organization_id AND event_type = 'appointment.reminder_due' AND is_active = true LIMIT 1;

                IF v_reminder_template IS NOT NULL THEN
                    v_rendered_reminder := v_reminder_template;
                    v_rendered_reminder := replace(v_rendered_reminder, '{{customer_name}}', NEW.client_name);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{branch_name}}', v_branch_name);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{service_name}}', v_service_name);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{professional_name}}', v_professional_name);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{appointment_date}}', v_formatted_date);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{appointment_time}}', v_formatted_time);
                    v_rendered_reminder := replace(v_rendered_reminder, '{{manage_booking_url}}', v_manage_url);

                    INSERT INTO public.notification_jobs (
                        organization_id, event_type, channel, appointment_id, customer_id, recipient, rendered_content, scheduled_for, idempotency_key
                    ) VALUES (
                        NEW.organization_id, 'appointment.reminder_due', 'whatsapp', NEW.id, NEW.customer_id, NEW.client_phone, v_rendered_reminder, v_reminder_time, 'appointment_reminder:' || NEW.id || ':' || extract(epoch from NEW.scheduled_at) || ':whatsapp'
                    ) ON CONFLICT DO NOTHING;
                END IF;
            END IF;
        END IF;
    END IF;

    -- CASE: UPDATE
    IF TG_OP = 'UPDATE' THEN
        -- 1. Reschedule (scheduled_at or employee_id changed)
        IF NEW.status IN ('scheduled', 'confirmed') AND (NEW.scheduled_at != OLD.scheduled_at OR NEW.employee_id != OLD.employee_id) THEN
            
            -- Cancel old reminders
            UPDATE public.notification_jobs SET status = 'cancelled' 
            WHERE appointment_id = NEW.id AND event_type = 'appointment.reminder_due' AND status IN ('pending', 'retry');

            -- Create Reschedule Notification
            IF v_settings.reschedule_notification_enabled THEN
                SELECT content INTO v_reschedule_template FROM public.notification_templates 
                WHERE organization_id = NEW.organization_id AND event_type = 'appointment.rescheduled' AND is_active = true LIMIT 1;

                IF v_reschedule_template IS NOT NULL THEN
                    v_rendered_reschedule := v_reschedule_template;
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{customer_name}}', NEW.client_name);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{branch_name}}', v_branch_name);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{service_name}}', v_service_name);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{professional_name}}', v_professional_name);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{appointment_date}}', v_formatted_date);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{appointment_time}}', v_formatted_time);
                    v_rendered_reschedule := replace(v_rendered_reschedule, '{{manage_booking_url}}', v_manage_url);

                    INSERT INTO public.notification_jobs (
                        organization_id, event_type, channel, appointment_id, customer_id, recipient, rendered_content, scheduled_for, idempotency_key
                    ) VALUES (
                        NEW.organization_id, 'appointment.rescheduled', 'whatsapp', NEW.id, NEW.customer_id, NEW.client_phone, v_rendered_reschedule, NOW(), 'appointment_rescheduled:' || NEW.id || ':' || extract(epoch from NEW.scheduled_at) || ':whatsapp'
                    ) ON CONFLICT DO NOTHING;
                END IF;
            END IF;

            -- Schedule New Reminder
            IF v_settings.appointment_reminder_enabled THEN
                v_reminder_time := NEW.scheduled_at - (v_settings.appointment_reminder_hours || ' hours')::INTERVAL;
                IF v_reminder_time > NOW() THEN
                    SELECT content INTO v_reminder_template FROM public.notification_templates 
                    WHERE organization_id = NEW.organization_id AND event_type = 'appointment.reminder_due' AND is_active = true LIMIT 1;

                    IF v_reminder_template IS NOT NULL THEN
                        v_rendered_reminder := v_reminder_template;
                        v_rendered_reminder := replace(v_rendered_reminder, '{{customer_name}}', NEW.client_name);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{branch_name}}', v_branch_name);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{service_name}}', v_service_name);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{professional_name}}', v_professional_name);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{appointment_date}}', v_formatted_date);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{appointment_time}}', v_formatted_time);
                        v_rendered_reminder := replace(v_rendered_reminder, '{{manage_booking_url}}', v_manage_url);

                        INSERT INTO public.notification_jobs (
                            organization_id, event_type, channel, appointment_id, customer_id, recipient, rendered_content, scheduled_for, idempotency_key
                        ) VALUES (
                            NEW.organization_id, 'appointment.reminder_due', 'whatsapp', NEW.id, NEW.customer_id, NEW.client_phone, v_rendered_reminder, v_reminder_time, 'appointment_reminder:' || NEW.id || ':' || extract(epoch from NEW.scheduled_at) || ':whatsapp'
                        ) ON CONFLICT DO NOTHING;
                    END IF;
                END IF;
            END IF;
        END IF;

        -- 2. Cancellation (status changed to cancelled)
        IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
            -- Cancel old reminders
            UPDATE notification_jobs SET status = 'cancelled' 
            WHERE appointment_id = NEW.id AND event_type = 'appointment.reminder_due' AND status IN ('pending', 'retry');

            IF v_settings.cancellation_notification_enabled THEN
                SELECT content INTO v_cancel_template FROM notification_templates 
                WHERE organization_id = NEW.organization_id AND event_type = 'appointment.cancelled' AND is_active = true LIMIT 1;

                IF v_cancel_template IS NOT NULL THEN
                    v_rendered_cancel := v_cancel_template;
                    v_rendered_cancel := replace(v_rendered_cancel, '{{customer_name}}', NEW.client_name);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{branch_name}}', v_branch_name);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{service_name}}', v_service_name);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{professional_name}}', v_professional_name);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{appointment_date}}', v_formatted_date);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{appointment_time}}', v_formatted_time);
                    v_rendered_cancel := replace(v_rendered_cancel, '{{manage_booking_url}}', v_manage_url);

                    INSERT INTO notification_jobs (
                        organization_id, event_type, channel, appointment_id, customer_id, recipient, rendered_content, scheduled_for, idempotency_key
                    ) VALUES (
                        NEW.organization_id, 'appointment.cancelled', 'whatsapp', NEW.id, NEW.customer_id, NEW.client_phone, v_rendered_cancel, NOW(), 'appointment_cancelled:' || NEW.id || ':' || extract(epoch from NOW()) || ':whatsapp'
                    ) ON CONFLICT DO NOTHING;
                END IF;
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

CREATE TRIGGER on_appointment_created_notification
    AFTER INSERT ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION trigger_enqueue_appointment_notifications();

CREATE TRIGGER on_appointment_updated_notification
    AFTER UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION trigger_enqueue_appointment_notifications();
