-- A session fee only applies once the therapist can take card payments.
--
-- Copying onboarding prices into session fees (20261218170000) gave fees to
-- therapists who have not set up Stripe yet. Their clients were then asked
-- to pay before booking, and the payment step refused because the therapist
-- cannot take cards, so they could not book at all. Until a therapist's
-- Stripe account can take payments, their fee is kept but not charged:
-- clients request times and therapists book sessions as before, unpaid.
--
-- Also: the application part of the onboarding fee copy used columns that do not
-- exist. Applications store the price in hourly_rate and currency; the copy
-- now uses those, and only fills a fee where the therapist has none.

CREATE OR REPLACE FUNCTION public.therapist_takes_cards(p_therapist_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.therapist_payment_accounts a
    WHERE a.therapist_id = p_therapist_id
      AND a.charges_enabled = true
      AND a.stripe_account_id IS NOT NULL
  );
$$;
REVOKE ALL ON FUNCTION public.therapist_takes_cards(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_takes_cards(uuid) TO authenticated, service_role;

-- Offered times carry the fee only when it can be charged.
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
  WHERE tc.id = NEW.therapist_client_id
    AND public.therapist_takes_cards(tc.therapist_user_id);
  NEW.session_fee := v_amount;
  NEW.fee_currency := COALESCE(v_currency, 'gbp');
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_saved_session_fee() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.require_payment_before_booking()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- verified-payment path / server
  -- Admin accounts booking as the client never pay.
  IF public.has_role(auth.uid(), 'admin'::public.app_role) AND EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = NEW.therapist_client_id AND tc.client_user_id = auth.uid()
  ) THEN
    RETURN NEW;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
      AND public.therapist_takes_cards(tc.therapist_user_id)
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_booking() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.require_payment_before_session_request()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- payment system / server
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
      AND public.therapist_takes_cards(tc.therapist_user_id)
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_session_request() FROM public, anon, authenticated;

-- Application price: hourly_rate and currency.
DROP TRIGGER IF EXISTS session_fee_from_application ON public.therapist_applications;
CREATE OR REPLACE FUNCTION public.session_fee_from_application()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.hourly_rate IS NOT DISTINCT FROM OLD.hourly_rate
     AND NEW.currency IS NOT DISTINCT FROM OLD.currency THEN
    RETURN NEW;
  END IF;
  -- The profile price wins: only fill a fee the therapist does not have yet.
  IF EXISTS (SELECT 1 FROM public.therapist_session_fees f WHERE f.therapist_id = NEW.user_id) THEN
    RETURN NEW;
  END IF;
  PERFORM public.sync_session_fee(NEW.user_id, NEW.hourly_rate, NEW.currency);
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.session_fee_from_application() FROM public, anon, authenticated;
CREATE TRIGGER session_fee_from_application
  AFTER INSERT OR UPDATE OF hourly_rate, currency ON public.therapist_applications
  FOR EACH ROW EXECUTE FUNCTION public.session_fee_from_application();

INSERT INTO public.therapist_session_fees (therapist_id, amount, currency, updated_at)
SELECT DISTINCT ON (a.user_id) a.user_id, round(a.hourly_rate, 2), lower(a.currency), now()
FROM public.therapist_applications a
JOIN public.user_roles r ON r.user_id = a.user_id AND r.role = 'therapist'::public.app_role
WHERE a.hourly_rate > 0 AND a.hourly_rate <= 10000000
  AND lower(coalesce(a.currency, '')) ~ '^[a-z]{3}$'
ORDER BY a.user_id, a.submitted_at DESC NULLS LAST
ON CONFLICT (therapist_id) DO NOTHING;
