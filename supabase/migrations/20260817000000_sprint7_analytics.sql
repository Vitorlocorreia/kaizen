-- Sprint 7: Analytics & Business Intelligence

-- 1. Helper to calculate Available Minutes
CREATE OR REPLACE FUNCTION calculate_available_minutes(
  p_branch_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
) RETURNS INTEGER LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  v_available_minutes INTEGER := 0;
  v_time_off_minutes INTEGER := 0;
BEGIN
  -- Sum schedule minutes for each day in the range
  -- Only considering employees that have schedules
  SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (es.end_time - es.start_time))/60), 0)::INTEGER
  INTO v_available_minutes
  FROM generate_series(p_start_date::date, (p_end_date - interval '1 day')::date, '1 day'::interval) as d(day)
  JOIN employee_schedules es ON es.branch_id = p_branch_id AND es.day_of_week = EXTRACT(DOW FROM d.day);

  -- Subtract time_offs
  SELECT COALESCE(SUM(EXTRACT(EPOCH FROM 
    LEAST(eto.end_time, p_end_date) - GREATEST(eto.start_time, p_start_date)
  )/60), 0)::INTEGER
  INTO v_time_off_minutes
  FROM employee_time_offs eto
  WHERE eto.branch_id = p_branch_id
    AND eto.start_time < p_end_date
    AND eto.end_time > p_start_date;

  RETURN GREATEST(v_available_minutes - v_time_off_minutes, 0);
END;
$$;

-- 2. Executive Metrics
CREATE OR REPLACE FUNCTION get_executive_metrics(
  p_branch_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS JSONB LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  v_interval INTERVAL;
  v_prev_start_date TIMESTAMPTZ;
  v_prev_end_date TIMESTAMPTZ;

  v_net_revenue NUMERIC := 0;
  v_prev_net_revenue NUMERIC := 0;
  
  v_completed_appointments INTEGER := 0;
  v_prev_completed_appointments INTEGER := 0;

  v_cancellations INTEGER := 0;
  v_prev_cancellations INTEGER := 0;

  v_no_shows INTEGER := 0;
  v_prev_no_shows INTEGER := 0;

  v_booked_minutes INTEGER := 0;
  v_prev_booked_minutes INTEGER := 0;

  v_available_minutes INTEGER := 0;
  v_prev_available_minutes INTEGER := 0;

  v_ticket_medio NUMERIC := 0;
  v_prev_ticket_medio NUMERIC := 0;

  v_new_customers INTEGER := 0;
  v_prev_new_customers INTEGER := 0;
  
  v_recurring_customers INTEGER := 0;
  v_prev_recurring_customers INTEGER := 0;

BEGIN
  v_interval := p_end_date - p_start_date;
  v_prev_start_date := p_start_date - v_interval;
  v_prev_end_date := p_start_date;

  -- 1. Net Revenue (from transactions)
  SELECT COALESCE(SUM(CASE WHEN type = 'payment' THEN amount_cents ELSE -amount_cents END), 0)
  INTO v_net_revenue
  FROM transactions t
  JOIN appointments a ON t.appointment_id = a.id
  WHERE a.branch_id = p_branch_id AND t.created_at >= p_start_date AND t.created_at < p_end_date;

  SELECT COALESCE(SUM(CASE WHEN type = 'payment' THEN amount_cents ELSE -amount_cents END), 0)
  INTO v_prev_net_revenue
  FROM transactions t
  JOIN appointments a ON t.appointment_id = a.id
  WHERE a.branch_id = p_branch_id AND t.created_at >= v_prev_start_date AND t.created_at < v_prev_end_date;

  -- 2. Appointments Stats
  SELECT 
    COUNT(*) FILTER (WHERE status = 'completed'),
    COUNT(*) FILTER (WHERE status = 'cancelled'),
    COUNT(*) FILTER (WHERE status = 'no_show'),
    COALESCE(SUM(duration_minutes) FILTER (WHERE status IN ('completed', 'scheduled', 'no_show')), 0)
  INTO 
    v_completed_appointments, v_cancellations, v_no_shows, v_booked_minutes
  FROM appointments
  WHERE branch_id = p_branch_id AND scheduled_at >= p_start_date AND scheduled_at < p_end_date;

  SELECT 
    COUNT(*) FILTER (WHERE status = 'completed'),
    COUNT(*) FILTER (WHERE status = 'cancelled'),
    COUNT(*) FILTER (WHERE status = 'no_show'),
    COALESCE(SUM(duration_minutes) FILTER (WHERE status IN ('completed', 'scheduled', 'no_show')), 0)
  INTO 
    v_prev_completed_appointments, v_prev_cancellations, v_prev_no_shows, v_prev_booked_minutes
  FROM appointments
  WHERE branch_id = p_branch_id AND scheduled_at >= v_prev_start_date AND scheduled_at < v_prev_end_date;

  -- 3. Average Ticket (net_revenue / distinct appointments with valid payments)
  DECLARE
    v_paid_appointments INTEGER := 0;
    v_prev_paid_appointments INTEGER := 0;
  BEGIN
    SELECT COUNT(DISTINCT t.appointment_id)
    INTO v_paid_appointments
    FROM transactions t
    JOIN appointments a ON t.appointment_id = a.id
    WHERE a.branch_id = p_branch_id 
      AND t.created_at >= p_start_date AND t.created_at < p_end_date
      AND t.type = 'payment';

    SELECT COUNT(DISTINCT t.appointment_id)
    INTO v_prev_paid_appointments
    FROM transactions t
    JOIN appointments a ON t.appointment_id = a.id
    WHERE a.branch_id = p_branch_id 
      AND t.created_at >= v_prev_start_date AND t.created_at < v_prev_end_date
      AND t.type = 'payment';

    IF v_paid_appointments > 0 THEN
      v_ticket_medio := v_net_revenue / v_paid_appointments;
    END IF;
    
    IF v_prev_paid_appointments > 0 THEN
      v_prev_ticket_medio := v_prev_net_revenue / v_prev_paid_appointments;
    END IF;
  END;

  -- 4. Occupancy Rate
  v_available_minutes := calculate_available_minutes(p_branch_id, p_start_date, p_end_date);
  v_prev_available_minutes := calculate_available_minutes(p_branch_id, v_prev_start_date, v_prev_end_date);

  -- 5. Customers
  -- New Customers: First completed appointment is in this period
  WITH first_visits AS (
    SELECT customer_id, MIN(scheduled_at) as first_visit
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id
    GROUP BY customer_id
  )
  SELECT COUNT(*) INTO v_new_customers
  FROM first_visits
  WHERE first_visit >= p_start_date AND first_visit < p_end_date;

  WITH first_visits AS (
    SELECT customer_id, MIN(scheduled_at) as first_visit
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id
    GROUP BY customer_id
  )
  SELECT COUNT(*) INTO v_prev_new_customers
  FROM first_visits
  WHERE first_visit >= v_prev_start_date AND first_visit < v_prev_end_date;

  -- Recurring Customers
  -- Customer had a completed appt in this period, AND had another completed appt BEFORE this visit/period
  WITH period_customers AS (
    SELECT DISTINCT customer_id
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id 
      AND scheduled_at >= p_start_date AND scheduled_at < p_end_date
  )
  SELECT COUNT(*) INTO v_recurring_customers
  FROM period_customers pc
  WHERE EXISTS (
    SELECT 1 FROM appointments a 
    WHERE a.customer_id = pc.customer_id 
      AND a.branch_id = p_branch_id 
      AND a.status = 'completed' 
      AND a.scheduled_at < p_start_date
  );

  WITH prev_period_customers AS (
    SELECT DISTINCT customer_id
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id 
      AND scheduled_at >= v_prev_start_date AND scheduled_at < v_prev_end_date
  )
  SELECT COUNT(*) INTO v_prev_recurring_customers
  FROM prev_period_customers pc
  WHERE EXISTS (
    SELECT 1 FROM appointments a 
    WHERE a.customer_id = pc.customer_id 
      AND a.branch_id = p_branch_id 
      AND a.status = 'completed' 
      AND a.scheduled_at < v_prev_start_date
  );

  RETURN jsonb_build_object(
    'current', jsonb_build_object(
      'net_revenue_cents', v_net_revenue,
      'ticket_medio_cents', v_ticket_medio,
      'completed_appointments', v_completed_appointments,
      'cancellations', v_cancellations,
      'no_shows', v_no_shows,
      'new_customers', v_new_customers,
      'recurring_customers', v_recurring_customers,
      'occupancy_rate', CASE WHEN v_available_minutes > 0 THEN LEAST((v_booked_minutes::numeric / v_available_minutes) * 100, 100) ELSE 0 END,
      'booked_minutes', v_booked_minutes,
      'available_minutes', v_available_minutes
    ),
    'previous', jsonb_build_object(
      'net_revenue_cents', v_prev_net_revenue,
      'ticket_medio_cents', v_prev_ticket_medio,
      'completed_appointments', v_prev_completed_appointments,
      'cancellations', v_prev_cancellations,
      'no_shows', v_prev_no_shows,
      'new_customers', v_prev_new_customers,
      'recurring_customers', v_prev_recurring_customers,
      'occupancy_rate', CASE WHEN v_prev_available_minutes > 0 THEN LEAST((v_prev_booked_minutes::numeric / v_prev_available_minutes) * 100, 100) ELSE 0 END,
      'booked_minutes', v_prev_booked_minutes,
      'available_minutes', v_prev_available_minutes
    )
  );
END;
$$;

-- 3. CRM Analytics
CREATE OR REPLACE FUNCTION get_crm_analytics(
  p_branch_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS JSONB LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  v_new INTEGER := 0;
  v_active INTEGER := 0;
  v_at_risk INTEGER := 0;
  v_inactive INTEGER := 0;
  v_vip INTEGER := 0;
  
  v_customers_in_period INTEGER := 0;
  v_repeat_customers_in_period INTEGER := 0;
  v_repeat_customer_rate NUMERIC := 0;
BEGIN
  SELECT 
    COUNT(*) FILTER (WHERE total_visits = 0) AS new_customers,
    COUNT(*) FILTER (WHERE total_visits > 0 AND last_visit >= now() - interval '30 days') AS active,
    COUNT(*) FILTER (WHERE total_visits > 0 AND last_visit >= now() - interval '60 days' AND last_visit < now() - interval '30 days') AS at_risk,
    COUNT(*) FILTER (WHERE total_visits > 0 AND last_visit < now() - interval '60 days') AS inactive,
    COUNT(*) FILTER (WHERE total_visits >= 10) AS vip
  INTO 
    v_new, v_active, v_at_risk, v_inactive, v_vip
  FROM (
    SELECT 
      c.id,
      COUNT(a.id) FILTER (WHERE a.status = 'completed') as total_visits,
      MAX(a.scheduled_at) FILTER (WHERE a.status = 'completed') as last_visit
    FROM customers c
    LEFT JOIN appointments a ON a.customer_id = c.id AND a.branch_id = p_branch_id
    WHERE c.organization_id = (SELECT organization_id FROM branches WHERE id = p_branch_id)
    GROUP BY c.id
  ) sub;

  -- Repeat Customer Rate Logic
  -- 1. Total unique customers served in period
  WITH period_customers AS (
    SELECT DISTINCT customer_id
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id 
      AND scheduled_at >= p_start_date AND scheduled_at < p_end_date
  )
  SELECT COUNT(*) INTO v_customers_in_period
  FROM period_customers;

  -- 2. Unique customers served in period who ALREADY HAD at least one prior visit
  WITH period_customers AS (
    SELECT DISTINCT customer_id
    FROM appointments
    WHERE status = 'completed' AND branch_id = p_branch_id 
      AND scheduled_at >= p_start_date AND scheduled_at < p_end_date
  )
  SELECT COUNT(*) INTO v_repeat_customers_in_period
  FROM period_customers pc
  WHERE EXISTS (
    SELECT 1 FROM appointments a 
    WHERE a.customer_id = pc.customer_id 
      AND a.branch_id = p_branch_id 
      AND a.status = 'completed' 
      AND a.scheduled_at < p_start_date
  );

  IF v_customers_in_period > 0 THEN
    v_repeat_customer_rate := (v_repeat_customers_in_period::numeric / v_customers_in_period) * 100;
  END IF;

  RETURN jsonb_build_object(
    'new', v_new,
    'active', v_active,
    'at_risk', v_at_risk,
    'inactive', v_inactive,
    'vip', v_vip,
    'repeat_customer_rate', v_repeat_customer_rate
  );
END;
$$;

-- 4. Finance Analytics
CREATE OR REPLACE FUNCTION get_finance_analytics(
  p_branch_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS JSONB LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  v_gross_payments NUMERIC := 0;
  v_refunds NUMERIC := 0;
  v_revenue_by_service JSONB;
  v_revenue_by_professional JSONB;
  v_commissions_pending NUMERIC := 0;
  v_commissions_paid NUMERIC := 0;
BEGIN
  -- Overall gross & refunds
  SELECT 
    COALESCE(SUM(amount_cents) FILTER (WHERE type = 'payment'), 0),
    COALESCE(SUM(amount_cents) FILTER (WHERE type = 'refund'), 0)
  INTO v_gross_payments, v_refunds
  FROM transactions t
  JOIN appointments a ON t.appointment_id = a.id
  WHERE a.branch_id = p_branch_id AND t.created_at >= p_start_date AND t.created_at < p_end_date;

  -- Revenue by Service
  SELECT COALESCE(jsonb_agg(jsonb_build_object('service_id', s.service_id, 'name', s.name, 'revenue', s.net_revenue)), '[]'::jsonb)
  INTO v_revenue_by_service
  FROM (
    SELECT a.service_id, srv.name, SUM(CASE WHEN t.type = 'payment' THEN t.amount_cents ELSE -t.amount_cents END) as net_revenue
    FROM transactions t
    JOIN appointments a ON t.appointment_id = a.id
    JOIN services srv ON a.service_id = srv.id
    WHERE a.branch_id = p_branch_id AND t.created_at >= p_start_date AND t.created_at < p_end_date
    GROUP BY a.service_id, srv.name
    ORDER BY net_revenue DESC
  ) s;

  -- Revenue by Professional
  SELECT COALESCE(jsonb_agg(jsonb_build_object('employee_id', e.employee_id, 'name', e.name, 'revenue', e.net_revenue)), '[]'::jsonb)
  INTO v_revenue_by_professional
  FROM (
    SELECT a.employee_id, emp.name, SUM(CASE WHEN t.type = 'payment' THEN t.amount_cents ELSE -t.amount_cents END) as net_revenue
    FROM transactions t
    JOIN appointments a ON t.appointment_id = a.id
    JOIN employee_profiles emp ON a.employee_id = emp.id
    WHERE a.branch_id = p_branch_id AND t.created_at >= p_start_date AND t.created_at < p_end_date
    GROUP BY a.employee_id, emp.name
    ORDER BY net_revenue DESC
  ) e;

  -- Commissions
  SELECT 
    COALESCE(SUM(amount_cents) FILTER (WHERE c.status = 'pending'), 0),
    COALESCE(SUM(amount_cents) FILTER (WHERE c.status = 'paid'), 0)
  INTO v_commissions_pending, v_commissions_paid
  FROM commissions c
  JOIN appointments a ON c.appointment_id = a.id
  WHERE a.branch_id = p_branch_id AND c.created_at >= p_start_date AND c.created_at < p_end_date;

  RETURN jsonb_build_object(
    'gross_payments_cents', v_gross_payments,
    'refunds_cents', v_refunds,
    'net_revenue_cents', v_gross_payments - v_refunds,
    'revenue_by_service', v_revenue_by_service,
    'revenue_by_professional', v_revenue_by_professional,
    'commissions_pending_cents', v_commissions_pending,
    'commissions_paid_cents', v_commissions_paid
  );
END;
$$;

-- 5. Scheduling Analytics
CREATE OR REPLACE FUNCTION get_scheduling_analytics(
  p_branch_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS JSONB LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  v_scheduled_count INTEGER := 0;
  v_completed_count INTEGER := 0;
  v_canceled_count INTEGER := 0;
  v_no_show_count INTEGER := 0;
  v_total_created INTEGER := 0;
  
  v_cancel_rate NUMERIC := 0;
  v_no_show_rate NUMERIC := 0;

  v_booked_minutes INTEGER := 0;
  v_available_minutes INTEGER := 0;
  v_occupancy_rate NUMERIC := 0;

  v_hot_hours JSONB;
BEGIN
  -- Overall counts
  SELECT 
    COUNT(*) FILTER (WHERE status = 'scheduled'),
    COUNT(*) FILTER (WHERE status = 'completed'),
    COUNT(*) FILTER (WHERE status = 'cancelled'),
    COUNT(*) FILTER (WHERE status = 'no_show'),
    COUNT(*)
  INTO v_scheduled_count, v_completed_count, v_canceled_count, v_no_show_count, v_total_created
  FROM appointments
  WHERE branch_id = p_branch_id AND scheduled_at >= p_start_date AND scheduled_at < p_end_date;

  -- Cancel rate = canceled / (total appointments in the period)
  IF v_total_created > 0 THEN
    v_cancel_rate := (v_canceled_count::numeric / v_total_created) * 100;
  END IF;

  -- No-show rate = no_show / (completed + no_show)
  -- Or no_show / (appointments that passed their scheduled time and were not canceled)
  IF (v_completed_count + v_no_show_count) > 0 THEN
    v_no_show_rate := (v_no_show_count::numeric / (v_completed_count + v_no_show_count)) * 100;
  END IF;

  -- Occupancy
  SELECT COALESCE(SUM(duration_minutes) FILTER (WHERE status IN ('completed', 'scheduled', 'no_show')), 0)
  INTO v_booked_minutes
  FROM appointments
  WHERE branch_id = p_branch_id AND scheduled_at >= p_start_date AND scheduled_at < p_end_date;

  v_available_minutes := calculate_available_minutes(p_branch_id, p_start_date, p_end_date);
  
  IF v_available_minutes > 0 THEN
    v_occupancy_rate := LEAST((v_booked_minutes::numeric / v_available_minutes) * 100, 100);
  END IF;

  -- Hot hours: group by EXTRACT(DOW FROM scheduled_at) and EXTRACT(HOUR FROM scheduled_at)
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'day_of_week', h.dow,
      'hour', h.hr,
      'count', h.cnt
    )
  ), '[]'::jsonb)
  INTO v_hot_hours
  FROM (
    SELECT 
      EXTRACT(DOW FROM scheduled_at AT TIME ZONE (SELECT COALESCE(timezone, 'UTC') FROM branches WHERE id = p_branch_id)) as dow,
      EXTRACT(HOUR FROM scheduled_at AT TIME ZONE (SELECT COALESCE(timezone, 'UTC') FROM branches WHERE id = p_branch_id)) as hr,
      COUNT(*) as cnt
    FROM appointments
    WHERE branch_id = p_branch_id AND scheduled_at >= p_start_date AND scheduled_at < p_end_date
      AND status IN ('completed', 'scheduled', 'no_show')
    GROUP BY dow, hr
    ORDER BY cnt DESC
    LIMIT 50
  ) h;

  RETURN jsonb_build_object(
    'cancel_rate', v_cancel_rate,
    'no_show_rate', v_no_show_rate,
    'occupancy_rate', v_occupancy_rate,
    'booked_minutes', v_booked_minutes,
    'available_minutes', v_available_minutes,
    'hot_hours', v_hot_hours
  );
END;
$$;
