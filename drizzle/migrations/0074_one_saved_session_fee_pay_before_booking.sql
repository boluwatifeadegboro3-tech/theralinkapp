CREATE TABLE public.therapist_session_fees (
  therapist_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL CHECK (amount >= 1 AND amount <= 10000),
  currency text NOT NULL DEFAULT 'gbp' CHECK (currency IN ('gbp','usd','eur','cad','aud')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_session_fees TO authenticated;
GRANT ALL ON public.therapist_session_fees TO service_role;
ALTER TABLE public.therapist_session_fees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapist reads own session fee" ON public.therapist_session_fees FOR SELECT TO authenticated
  USING (therapist_id = (select auth.uid()));
CREATE POLICY "Connected client reads therapist session fee" ON public.therapist_session_fees FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.therapist_clients tc
                 WHERE tc.therapist_user_id = therapist_session_fees.therapist_id
                   AND tc.client_user_id = (select auth.uid()) AND tc.status = 'active'));
CREATE POLICY "Therapist saves own session fee" ON public.therapist_session_fees FOR INSERT TO authenticated
  WITH CHECK (therapist_id = (select auth.uid()));
CREATE POLICY "Therapist changes own session fee" ON public.therapist_session_fees FOR UPDATE TO authenticated
  USING (therapist_id = (select auth.uid())) WITH CHECK (therapist_id = (select auth.uid()));
CREATE POLICY "Therapist removes own session fee" ON public.therapist_session_fees FOR DELETE TO authenticated
  USING (therapist_id = (select auth.uid()));

-- Every offered time carries the therapist's saved fee (or none). Whatever the app sends is ignored.
CREATE OR REPLACE FUNCTION public.apply_saved_session_fee()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_amount numeric;
  v_currency text;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF auth.uid() IS NOT NULL THEN
      NEW.session_fee := OLD.session_fee;
      NEW.fee_currency := OLD.fee_currency;
    END IF;
    RETURN NEW;
  END IF;
  SELECT f.amount, f.currency INTO v_amount, v_currency
  FROM public.therapist_clients tc
  JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
  WHERE tc.id = NEW.therapist_client_id;
  NEW.session_fee := v_amount;
  NEW.fee_currency := COALESCE(v_currency, 'gbp');
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_saved_session_fee() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS apply_saved_session_fee ON public.session_slot_proposals;
CREATE TRIGGER apply_saved_session_fee BEFORE INSERT OR UPDATE ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.apply_saved_session_fee();

-- With a saved fee, only the payment system (no signed-in user) may book a session.
CREATE OR REPLACE FUNCTION public.require_payment_before_booking()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- verified-payment path / server
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_booking() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS require_payment_before_booking ON public.therapist_client_video_sessions;
CREATE TRIGGER require_payment_before_booking BEFORE INSERT ON public.therapist_client_video_sessions
  FOR EACH ROW EXECUTE FUNCTION public.require_payment_before_booking();