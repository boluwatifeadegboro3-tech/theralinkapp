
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
  _client_name text;
  _is_therapist boolean;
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

  -- Require the inviter to have therapist or admin role (not full marketplace verification).
  SELECT EXISTS(
    SELECT 1 FROM public.user_roles
    WHERE user_id = _inv.therapist_user_id AND role IN ('therapist','admin')
  ) INTO _is_therapist;

  IF NOT _is_therapist THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inviter_not_therapist');
  END IF;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status='accepted', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client') INTO _client_name
  FROM public.profiles WHERE id=_uid;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
      COALESCE(_client_name, 'A client') || ' accepted your invitation.',
      '/therapist?tab=clients',
      jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid, 'therapist_client_id', _relationship_id));
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    DELETE FROM public.notifications
     WHERE user_id=_uid AND kind='therapist_invitation'
       AND (route='/invite/'||_token OR route='/invitations'
            OR data->>'invitation_id'=_inv.id::text OR body ILIKE '%'||_token||'%');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  RETURN jsonb_build_object('ok', true, 'therapist_client_id', _relationship_id, 'therapist_user_id', _inv.therapist_user_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decline_client_invitation(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _client_name text;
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

  UPDATE public.client_invitations
     SET status='declined', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client') INTO _client_name
  FROM public.profiles WHERE id=_uid;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_declined_invite', 'Invitation declined',
      COALESCE(_client_name, 'A client') || ' declined your invitation.',
      '/therapist?tab=clients',
      jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid));
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    DELETE FROM public.notifications
     WHERE user_id=_uid AND kind='therapist_invitation'
       AND (route='/invite/'||_token OR route='/invitations'
            OR data->>'invitation_id'=_inv.id::text OR body ILIKE '%'||_token||'%');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_declined');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  RETURN jsonb_build_object('ok', true);
END;
$function$;
