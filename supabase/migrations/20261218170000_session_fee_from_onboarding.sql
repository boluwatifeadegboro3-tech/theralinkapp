-- The price a therapist sets during onboarding is their price per session.
-- Until now it only showed on their profile; the fee clients are charged came
-- from a separate setting in Billing, so sessions stayed free unless the
-- therapist set it again. This copies the onboarding price across whenever it
-- is entered or changed, and fills it in for therapists who already set one.
-- Safe to run more than once.

-- Allow every currency the onboarding picker offers (Stripe supports them),
-- and amounts in currencies with large unit values.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT conrelid::regclass AS tbl, conname
    FROM pg_constraint
    WHERE contype = 'c'
      AND conrelid IN ('public.therapist_session_fees'::regclass, 'public.session_slot_proposals'::regclass)
      AND (pg_get_constraintdef(oid) ILIKE '%currency%' OR pg_get_constraintdef(oid) ILIKE '%amount%' OR pg_get_constraintdef(oid) ILIKE '%session_fee%')
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
  END LOOP;
END $$;

ALTER TABLE public.therapist_session_fees
  ADD CONSTRAINT therapist_session_fees_currency_code CHECK (currency ~ '^[a-z]{3}$'),
  ADD CONSTRAINT therapist_session_fees_amount_range CHECK (amount > 0 AND amount <= 10000000);
ALTER TABLE public.session_slot_proposals
  ADD CONSTRAINT session_slot_proposals_fee_currency_code CHECK (fee_currency ~ '^[a-z]{3}$'),
  ADD CONSTRAINT session_slot_proposals_session_fee_range CHECK (session_fee IS NULL OR (session_fee > 0 AND session_fee <= 10000000));

CREATE OR REPLACE FUNCTION public.sync_session_fee(p_therapist uuid, p_amount numeric, p_currency text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_therapist IS NULL OR p_amount IS NULL OR p_amount <= 0 THEN RETURN; END IF;
  IF lower(coalesce(p_currency, '')) !~ '^[a-z]{3}$' THEN RETURN; END IF;
  INSERT INTO public.therapist_session_fees (therapist_id, amount, currency, updated_at)
  VALUES (p_therapist, round(p_amount, 2), lower(p_currency), now())
  ON CONFLICT (therapist_id) DO UPDATE
    SET amount = EXCLUDED.amount, currency = EXCLUDED.currency, updated_at = now();
EXCEPTION WHEN others THEN
  -- Never block a profile or application save because of the fee copy.
  RAISE WARNING 'sync_session_fee skipped for %: %', p_therapist, SQLERRM;
END $$;
REVOKE EXECUTE ON FUNCTION public.sync_session_fee(uuid, numeric, text) FROM public, anon, authenticated;

-- Profile: only when the price itself is entered or changed.
CREATE OR REPLACE FUNCTION public.session_fee_from_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_new numeric := coalesce(NEW.public_fee_amount_pending, NEW.public_fee_amount);
  v_old numeric;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    v_old := coalesce(OLD.public_fee_amount_pending, OLD.public_fee_amount);
    IF v_new IS NOT DISTINCT FROM v_old AND NEW.public_fee_currency IS NOT DISTINCT FROM OLD.public_fee_currency THEN
      RETURN NEW;
    END IF;
  END IF;
  PERFORM public.sync_session_fee(NEW.id, v_new, NEW.public_fee_currency);
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.session_fee_from_profile() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS session_fee_from_profile ON public.profiles;
CREATE TRIGGER session_fee_from_profile
  AFTER INSERT OR UPDATE OF public_fee_amount, public_fee_amount_pending, public_fee_currency ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.session_fee_from_profile();

-- Application: the price submitted with the therapist application.
CREATE OR REPLACE FUNCTION public.session_fee_from_application()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.public_fee_amount IS NOT DISTINCT FROM OLD.public_fee_amount
     AND NEW.public_fee_currency IS NOT DISTINCT FROM OLD.public_fee_currency THEN
    RETURN NEW;
  END IF;
  PERFORM public.sync_session_fee(NEW.user_id, NEW.public_fee_amount, NEW.public_fee_currency);
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.session_fee_from_application() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS session_fee_from_application ON public.therapist_applications;
CREATE TRIGGER session_fee_from_application
  AFTER INSERT OR UPDATE OF public_fee_amount, public_fee_currency ON public.therapist_applications
  FOR EACH ROW EXECUTE FUNCTION public.session_fee_from_application();

-- Therapists who already set a price but have no session fee yet.
INSERT INTO public.therapist_session_fees (therapist_id, amount, currency, updated_at)
SELECT p.id, round(coalesce(p.public_fee_amount_pending, p.public_fee_amount), 2), lower(p.public_fee_currency), now()
FROM public.profiles p
JOIN public.user_roles r ON r.user_id = p.id AND r.role = 'therapist'::public.app_role
WHERE coalesce(p.public_fee_amount_pending, p.public_fee_amount) > 0
  AND coalesce(p.public_fee_amount_pending, p.public_fee_amount) <= 10000000
  AND lower(coalesce(p.public_fee_currency, '')) ~ '^[a-z]{3}$'
ON CONFLICT (therapist_id) DO NOTHING;

-- ...and those whose price is only on their application (latest one).
INSERT INTO public.therapist_session_fees (therapist_id, amount, currency, updated_at)
SELECT DISTINCT ON (a.user_id) a.user_id, round(a.public_fee_amount, 2), lower(a.public_fee_currency), now()
FROM public.therapist_applications a
JOIN public.user_roles r ON r.user_id = a.user_id AND r.role = 'therapist'::public.app_role
WHERE a.public_fee_amount > 0 AND a.public_fee_amount <= 10000000
  AND lower(coalesce(a.public_fee_currency, '')) ~ '^[a-z]{3}$'
ORDER BY a.user_id, a.submitted_at DESC NULLS LAST
ON CONFLICT (therapist_id) DO NOTHING;
