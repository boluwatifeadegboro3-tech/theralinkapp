ALTER TABLE public.session_requests DROP CONSTRAINT IF EXISTS session_requests_status_check;
ALTER TABLE public.session_requests ADD CONSTRAINT session_requests_status_check
  CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'declined'::text, 'rescheduled'::text, 'cancelled'::text, 'completed'::text]));