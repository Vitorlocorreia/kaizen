-- Sprint 4: Public Booking Tokenization
ALTER TABLE public.appointments ADD COLUMN cancel_token UUID DEFAULT gen_random_uuid() UNIQUE;

-- Create an index for fast lookups by token since it will be used for public route retrieval
CREATE INDEX idx_appointments_cancel_token ON public.appointments(cancel_token);
