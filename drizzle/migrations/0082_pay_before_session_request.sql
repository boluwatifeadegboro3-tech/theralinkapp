-- Pay before a session request reaches the therapist.
-- When a therapist has a saved session fee, a client's request is created only
-- by the payment system after Stripe confirms the card payment. Declining a paid
-- request, or the client withdrawing it before an answer, refunds in full.

ALTER TABLE public.session_charges
  ADD COLUMN IF NOT EXISTS therapist_client_id uuid REFERENCES public.therapist_clients(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS request_time timestamptz,
  ADD COLUMN IF NOT EXISTS request_note text CHECK (request_note IS NULL OR char_length(request_note) <= 1000),
  ADD COLUMN IF NOT EXISTS request_rescheduled_from uuid,
  ADD COLUMN IF NOT EXISTS session_request_id uuid REFERENCES public.session_requests(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS session_charges_one_per_request
  ON public.session_charges (session_request_id) WHERE session_request_id IS NOT NULL;

-- With a saved fee, a signed-in client cannot create an unpaid request.
-- Admin accounts are exempt (they book without paying).
CREATE OR REPLACE FUNCTION public.require_payment_before_session_request()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- payment system / server
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_session_request() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS require_payment_before_session_request ON public.session_requests;
CREATE TRIGGER require_payment_before_session_request BEFORE INSERT ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.require_payment_before_session_request();
