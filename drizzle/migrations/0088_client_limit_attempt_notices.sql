CREATE OR REPLACE FUNCTION public._note_client_limit_attempt(_therapist uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF _therapist IS NULL THEN RETURN; END IF;
  -- One notice a day at most, however many times people retry.
  PERFORM 1 FROM public.profiles WHERE id = _therapist FOR UPDATE;
  IF EXISTS (SELECT 1 FROM public.notifications WHERE user_id = _therapist AND kind = 'client_limit_attempt' AND created_at > now() - interval '24 hours') THEN RETURN; END IF;
  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (_therapist, 'client_limit_attempt', 'A client tried to connect',
    'Someone tried to connect with you, but your plan''s client list is full. Upgrade your plan to accept new clients.',
    '/therapist?view=settings&section=billing', '{}'::jsonb);
EXCEPTION WHEN OTHERS THEN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public._note_client_limit_attempt(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._client_connection_blocked(_therapist uuid, _client uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF EXISTS (SELECT 1 FROM public.therapist_clients WHERE therapist_user_id = _therapist AND client_user_id = _client AND status = 'active') THEN RETURN false; END IF;
  RETURN NOT public.therapist_has_client_capacity(_therapist);
END $fn$;
REVOKE ALL ON FUNCTION public._client_connection_blocked(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- A client about to accept a pending connection asks first; a full list is reported once a day.
CREATE OR REPLACE FUNCTION public.report_client_limit_attempt(_connection_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _row public.therapist_clients%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  SELECT * INTO _row FROM public.therapist_clients WHERE id = _connection_id AND client_user_id = auth.uid() AND status = 'pending';
  IF NOT FOUND THEN RETURN false; END IF;
  IF NOT public._client_connection_blocked(_row.therapist_user_id, auth.uid()) THEN RETURN false; END IF;
  PERFORM public._note_client_limit_attempt(_row.therapist_user_id);
  RETURN true;
END $fn$;
REVOKE ALL ON FUNCTION public.report_client_limit_attempt(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_client_limit_attempt(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _relationship_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = _uid;

  SELECT * INTO _inv FROM public.client_invitations WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  IF _inv.status <> 'pending' THEN RETURN jsonb_build_object('ok', false, 'error', _inv.status); END IF;
  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations SET status='expired', responded_at=COALESCE(responded_at, now()) WHERE id=_inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;
  IF lower(_inv.invited_email) <> lower(_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;
  IF NOT public.is_verified_therapist(_inv.therapist_user_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inviter_not_verified_therapist');
  END IF;
  -- Plan full: nothing connects, the invitation stays open, the therapist is told (once a day).
  IF public._client_connection_blocked(_inv.therapist_user_id, _uid) THEN
    PERFORM public._note_client_limit_attempt(_inv.therapist_user_id);
    RETURN jsonb_build_object('ok', false, 'error', 'client_limit_reached');
  END IF;

  PERFORM public.ensure_own_profile();

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status='accepted', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', _uid, 'therapist_client_id', _relationship_id));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'therapist', 'invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', _inv.therapist_user_id, 'therapist_client_id', _relationship_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_relationship_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT t.therapist_user_id, t.used_by
    INTO v_therapist_id, v_used_by
  FROM public.therapist_invite_tokens t WHERE t.token = p_token FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  -- Plan full: nothing connects and the code stays unused. NULL tells the app; the therapist is told (once a day).
  IF public._client_connection_blocked(v_therapist_id, auth.uid()) THEN
    PERFORM public._note_client_limit_attempt(v_therapist_id);
    RETURN NULL;
  END IF;

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by = auth.uid() WHERE token = p_token;

  IF v_used_by IS NULL THEN
    INSERT INTO public.therapist_invite_tokens (therapist_user_id)
    VALUES (v_therapist_id);
  END IF;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO v_relationship_id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (v_therapist_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', auth.uid(), 'therapist_client_id', v_relationship_id, 'legacy_token', p_token));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (auth.uid(), v_therapist_id, 'client', 'legacy_invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN v_therapist_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.accept_client_therapist_invite(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _uid uuid:=auth.uid(); _inv client_therapist_invites%ROWTYPE; _rel uuid;
BEGIN
 IF _uid IS NULL THEN RETURN jsonb_build_object('ok',false,'error','unauthenticated'); END IF;
 SELECT * INTO _inv FROM client_therapist_invites WHERE token=_token FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','not_found'); END IF;
 IF _inv.client_user_id=_uid THEN RETURN jsonb_build_object('ok',false,'error','own_invite'); END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_uid AND lower(email)=_inv.therapist_email AND email_confirmed_at IS NOT NULL) THEN RETURN jsonb_build_object('ok',false,'error','invited_email_required'); END IF;
 IF NOT EXISTS(SELECT 1 FROM client_sharing_agreements WHERE id=_inv.sharing_agreement_id AND client_user_id=_inv.client_user_id AND revoked_at IS NULL) THEN RETURN jsonb_build_object('ok',false,'error','agreement_required'); END IF;
 IF _inv.status='accepted' AND _inv.accepted_by_user_id=_uid THEN RETURN jsonb_build_object('ok',true,'already',true,'client_user_id',_inv.client_user_id); END IF;
 IF _inv.status NOT IN ('pending','sent','awaiting_approval') THEN RETURN jsonb_build_object('ok',false,'error',_inv.status); END IF;
 IF _inv.status='awaiting_approval' AND _inv.accepted_by_user_id IS DISTINCT FROM _uid THEN RETURN jsonb_build_object('ok',false,'error','accepted'); END IF;
 IF NOT is_verified_therapist(_uid) THEN
 UPDATE client_therapist_invites SET status='awaiting_approval',accepted_by_user_id=_uid WHERE id=_inv.id;
 RETURN jsonb_build_object('ok',false,'error','awaiting_approval');
 END IF;
 -- Plan full: the invitation stays open until the therapist upgrades.
 IF public._client_connection_blocked(_uid, _inv.client_user_id) THEN RETURN jsonb_build_object('ok',false,'error','client_limit_reached'); END IF;
 PERFORM ensure_own_profile();
 _rel:=_connect_client_invite(_inv.id,_uid);
 RETURN jsonb_build_object('ok',true,'client_user_id',_inv.client_user_id,'therapist_client_id',_rel);
END $function$;

CREATE OR REPLACE FUNCTION public.submit_client_request_with_intake(_therapist_user_id uuid, _message text, _presenting_concerns text, _relevant_history text, _current_medications text, _safety_considerations text, _goals_for_therapy text, _consent_to_treat boolean, _client_age integer DEFAULT NULL::integer)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE _uid uuid := auth.uid(); _request_id uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  IF _therapist_user_id IS NULL THEN RAISE EXCEPTION 'therapist_required'; END IF;
  IF _consent_to_treat IS NOT TRUE THEN RAISE EXCEPTION 'consent_required'; END IF;
  IF length(trim(coalesce(_presenting_concerns, ''))) = 0 THEN RAISE EXCEPTION 'intake_required'; END IF;
  IF _client_age IS NOT NULL AND (_client_age < 0 OR _client_age > 120) THEN RAISE EXCEPTION 'invalid_age'; END IF;
  IF EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = _uid AND tc.therapist_user_id = _therapist_user_id AND tc.status = 'active') THEN RAISE EXCEPTION 'already_connected'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = _therapist_user_id AND pr.discoverable = true AND pr.discoverable_status = 'approved') THEN RAISE EXCEPTION 'therapist_not_available'; END IF;
  IF EXISTS (SELECT 1 FROM public.client_requests cr WHERE cr.client_user_id = _uid AND cr.therapist_user_id = _therapist_user_id AND cr.status = 'pending') THEN RAISE EXCEPTION 'already_pending'; END IF;
  -- Plan full: no request is created. NULL tells the app; the therapist is told (once a day).
  IF NOT public.therapist_has_client_capacity(_therapist_user_id) THEN
    PERFORM public._note_client_limit_attempt(_therapist_user_id);
    RETURN NULL;
  END IF;
  INSERT INTO public.client_requests (client_user_id, therapist_user_id, message, status)
  VALUES (_uid, _therapist_user_id, NULLIF(trim(_message), ''), 'pending') RETURNING id INTO _request_id;
  INSERT INTO public.client_intake_forms (client_request_id, client_user_id, therapist_user_id, presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, consent_to_treat, client_age)
  VALUES (_request_id, _uid, _therapist_user_id, NULLIF(trim(_presenting_concerns), ''), NULLIF(trim(_relevant_history), ''), NULLIF(trim(_current_medications), ''), NULLIF(trim(_safety_considerations), ''), NULLIF(trim(_goals_for_therapy), ''), true, _client_age);
  RETURN _request_id;
END; $function$;