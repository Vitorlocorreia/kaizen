-- Rate Limiting Strategy using Postgres
CREATE TABLE public.rate_limits (
    key text NOT NULL,
    action text NOT NULL,
    hits integer DEFAULT 1,
    window_start timestamp with time zone DEFAULT now(),
    PRIMARY KEY (key, action)
);

-- Enable RLS
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- No policies for public.rate_limits because it's strictly accessed by SECURITY DEFINER RPCs

CREATE OR REPLACE FUNCTION public.check_rate_limit(
    p_key text,
    p_action text,
    p_max_hits integer,
    p_window_seconds integer
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_hits integer;
    v_window_start timestamp with time zone;
BEGIN
    -- Prune old limits sporadically (could also be done via cron, but inline is fine for light load)
    DELETE FROM public.rate_limits WHERE window_start < now() - (p_window_seconds || ' seconds')::interval;

    SELECT hits, window_start INTO v_hits, v_window_start
    FROM public.rate_limits
    WHERE key = p_key AND action = p_action
    FOR UPDATE;

    IF NOT FOUND THEN
        INSERT INTO public.rate_limits (key, action, hits, window_start)
        VALUES (p_key, p_action, 1, now());
        RETURN true;
    END IF;

    IF v_window_start < now() - (p_window_seconds || ' seconds')::interval THEN
        UPDATE public.rate_limits
        SET hits = 1, window_start = now()
        WHERE key = p_key AND action = p_action;
        RETURN true;
    END IF;

    IF v_hits >= p_max_hits THEN
        RETURN false;
    END IF;

    UPDATE public.rate_limits
    SET hits = hits + 1
    WHERE key = p_key AND action = p_action;
    
    RETURN true;
END;
$function$;
