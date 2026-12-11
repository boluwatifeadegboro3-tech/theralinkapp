CREATE OR REPLACE FUNCTION public.accept_session_slot_proposal(p_proposal_id uuid, p_slot_index integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_prop public.session_slot_proposals%ROWTYPE;
  v_tc public.therapist_clients%ROWTYPE;
  v_slot timestamptz;
  v_session_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO v_prop FROM public.session_slot_proposals WHERE id = p_proposal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'proposal_not_found'; END IF;
  IF v_prop.status <> 'pending' THEN RAISE EXCEPTION 'proposal_not_pending'; END IF;
  IF v_prop.expires_at IS NOT NULL AND v_prop.expires_at < now() THEN RAISE EXCEPTION 'proposal_expired'; END IF;
  SELECT * INTO v_tc FROM public.therapist_clients WHERE id = v_prop.therapist_client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'relationship_not_found'; END IF;
  IF auth.uid() <> v_tc.therapist_user_id AND auth.uid() <> v_tc.client_user_id THEN RAISE EXCEPTION 'forbidden'; END IF;
  -- Paid times are confirmed only by verified payment. Admin accounts booking
  -- as the client are exempt and book without paying.
  IF v_prop.session_fee IS NOT NULL
     AND NOT (auth.uid() = v_tc.client_user_id AND public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  v_slot := CASE p_slot_index WHEN 1 THEN v_prop.slot_1 WHEN 2 THEN v_prop.slot_2 WHEN 3 THEN v_prop.slot_3 ELSE NULL END;
  IF v_slot IS NULL THEN RAISE EXCEPTION 'invalid_slot'; END IF;
  INSERT INTO public.therapist_client_video_sessions (therapist_client_id, room_name, scheduled_for, duration_minutes, status, created_by)
  VALUES (v_prop.therapist_client_id, 'tl-' || replace(gen_random_uuid()::text, '-', ''), v_slot, COALESCE(v_prop.duration_minutes, 60), 'scheduled', auth.uid())
  RETURNING id INTO v_session_id;
  -- Every check above has passed, so the client-side "decline only" guard steps aside.
  PERFORM set_config('theralink.confirming_booking', 'on', true);
  UPDATE public.session_slot_proposals SET status = 'accepted', accepted_slot_index = p_slot_index WHERE id = p_proposal_id;
  PERFORM set_config('theralink.confirming_booking', 'off', true);
  RETURN v_session_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.require_payment_before_booking()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $function$;