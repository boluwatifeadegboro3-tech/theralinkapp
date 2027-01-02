CREATE OR REPLACE FUNCTION public.require_explicit_session_fee_choice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_therapist uuid;
BEGIN
 SELECT therapist_user_id INTO v_therapist FROM public.therapist_clients WHERE id=NEW.therapist_client_id;
 IF TG_TABLE_NAME <> 'session_slot_proposals' THEN
  IF NEW.is_free_consultation THEN RETURN NEW; END IF;
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.therapist_session_fees WHERE therapist_id=v_therapist) THEN
  IF NOT EXISTS(SELECT 1 FROM public.therapist_free_session_choices WHERE therapist_id=v_therapist AND offers_free_sessions) THEN RAISE EXCEPTION 'session_fee_not_set'; END IF;
 ELSIF auth.uid() IS NOT NULL AND NOT public.therapist_takes_cards(v_therapist) AND NOT (public.has_role(auth.uid(),'admin'::public.app_role) AND EXISTS(SELECT 1 FROM public.therapist_clients WHERE id=NEW.therapist_client_id AND client_user_id=auth.uid())) THEN
  RAISE EXCEPTION 'payment_setup_required';
 END IF;
 RETURN NEW;
END $$;