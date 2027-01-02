CREATE TABLE public.therapist_free_session_choices (therapist_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, offers_free_sessions boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.therapist_free_session_choices TO authenticated;
GRANT ALL ON public.therapist_free_session_choices TO service_role;
ALTER TABLE public.therapist_free_session_choices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Therapist reads own free choice" ON public.therapist_free_session_choices FOR SELECT TO authenticated USING (therapist_id = (select auth.uid()));
CREATE OR REPLACE FUNCTION public.set_session_fee_choice(p_amount numeric, p_currency text DEFAULT 'gbp') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
 IF v_uid IS NULL OR NOT public.account_in_good_standing() OR NOT public.session_meets_two_step() OR NOT (public.has_role(v_uid,'therapist'::public.app_role) OR public.has_role(v_uid,'admin'::public.app_role)) THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF p_amount IS NOT NULL AND (p_amount < 1 OR p_amount > 10000000 OR p_amount <> round(p_amount,2) OR p_amount::text IN ('NaN','Infinity','-Infinity') OR p_currency !~ '^[a-z]{3}$') THEN RAISE EXCEPTION 'invalid_fee'; END IF;
 PERFORM 1 FROM public.profiles WHERE id=v_uid FOR UPDATE;
 INSERT INTO public.therapist_free_session_choices VALUES (v_uid,p_amount IS NULL) ON CONFLICT (therapist_id) DO UPDATE SET offers_free_sessions=EXCLUDED.offers_free_sessions;
 IF p_amount IS NULL THEN DELETE FROM public.therapist_session_fees WHERE therapist_id=v_uid;
 ELSE INSERT INTO public.therapist_session_fees(therapist_id,amount,currency,updated_at) VALUES(v_uid,p_amount,p_currency,now()) ON CONFLICT(therapist_id) DO UPDATE SET amount=EXCLUDED.amount,currency=EXCLUDED.currency,updated_at=now(); END IF;
END $$;
REVOKE ALL ON FUNCTION public.set_session_fee_choice(numeric,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.set_session_fee_choice(numeric,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_public_session_fee(p_therapist_id uuid) RETURNS TABLE(amount numeric,currency text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT COALESCE(f.amount,0)::numeric, COALESCE(f.currency,'gbp')::text FROM public.profiles p
 LEFT JOIN public.therapist_session_fees f ON f.therapist_id=p.id
 LEFT JOIN public.therapist_free_session_choices c ON c.therapist_id=p.id
 WHERE p.id=p_therapist_id AND (f.therapist_id IS NOT NULL OR c.offers_free_sessions=true)
 AND (p.discoverable=true OR p.id=auth.uid() OR EXISTS(SELECT 1 FROM public.therapist_clients tc WHERE tc.therapist_user_id=p.id AND tc.client_user_id=auth.uid() AND tc.status='active'));
$$;
CREATE OR REPLACE FUNCTION public.require_explicit_session_fee_choice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_therapist uuid;
BEGIN
 SELECT therapist_user_id INTO v_therapist FROM public.therapist_clients WHERE id=NEW.therapist_client_id;
 -- The established intro guard separately verifies eligibility and the exact intro time.
 IF TG_TABLE_NAME <> 'session_slot_proposals' AND NEW.is_free_consultation THEN RETURN NEW; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.therapist_session_fees WHERE therapist_id=v_therapist) THEN
  IF NOT EXISTS(SELECT 1 FROM public.therapist_free_session_choices WHERE therapist_id=v_therapist AND offers_free_sessions) THEN RAISE EXCEPTION 'session_fee_not_set'; END IF;
 ELSIF auth.uid() IS NOT NULL AND NOT public.therapist_takes_cards(v_therapist) AND NOT (public.has_role(auth.uid(),'admin'::public.app_role) AND EXISTS(SELECT 1 FROM public.therapist_clients WHERE id=NEW.therapist_client_id AND client_user_id=auth.uid())) THEN
  RAISE EXCEPTION 'payment_setup_required';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.require_explicit_session_fee_choice() FROM public,anon,authenticated;
CREATE TRIGGER explicit_session_fee_choice BEFORE INSERT ON public.session_requests FOR EACH ROW EXECUTE FUNCTION public.require_explicit_session_fee_choice();
CREATE TRIGGER explicit_session_fee_choice BEFORE INSERT ON public.therapist_client_video_sessions FOR EACH ROW EXECUTE FUNCTION public.require_explicit_session_fee_choice();
CREATE TRIGGER explicit_session_fee_choice BEFORE INSERT ON public.session_slot_proposals FOR EACH ROW EXECUTE FUNCTION public.require_explicit_session_fee_choice();