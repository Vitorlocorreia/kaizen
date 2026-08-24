-- Sprint 4: Adjustments based on User Feedback

-- 1. Token Management: Replace plaintext UUID with text hash
ALTER TABLE public.appointments DROP COLUMN IF EXISTS cancel_token;
ALTER TABLE public.appointments ADD COLUMN manage_token_hash TEXT UNIQUE;

CREATE INDEX idx_appointments_manage_token_hash ON public.appointments(manage_token_hash);
