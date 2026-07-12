CREATE OR REPLACE FUNCTION public.verify_client_invitation(_token text)
RETURNS TABLE (
  invitation_id uuid,
  therapist_user_id uuid,
  therapist_display_name text,
  therapist_photo_url text,
  therapist_modality text,
  invited_email text,
  message text,
  status text,
  expires_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ci.id,
    ci.therapist_user_id,
    COALESCE(p.public_display_name, p.nickname, 'Your therapist')::text AS therapist_display_name,
    COALESCE(p.public_photo_url, p.therapist_avatar_url)::text AS therapist_photo_url,
    COALESCE(p.public_modality, p.practice_modality)::text AS therapist_modality,
    ci.invited_email,
    ci.message,
    CASE
      WHEN ci.status = 'pending' AND ci.expires_at < now() THEN 'expired'
      ELSE ci.status
    END::text AS status,
    ci.expires_at
  FROM public.client_invitations ci
  LEFT JOIN public.profiles p ON p.id = ci.therapist_user_id
  WHERE ci.token = _token
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_client_invitation(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _relationship_id uuid;
  _client_name text;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = _uid;

  SELECT * INTO _inv
  FROM public.client_invitations
  WHERE token = _token
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF _inv.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;

  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations
       SET status = 'expired', responded_at = COALESCE(responded_at, now())
     WHERE id = _inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF lower(_inv.invited_email) <> lower(_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET
    status = 'active',
    connected_at = COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status = 'accepted',
         responded_at = now(),
         invited_user_id = _uid
   WHERE id = _inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client')
    INTO _client_name
  FROM public.profiles
  WHERE id = _uid;

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (
    _inv.therapist_user_id,
    'client_accepted_invite',
    'Invitation accepted',
    COALESCE(_client_name, 'A client') || ' accepted your invitation.',
    '/therapist?tab=clients',
    jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid, 'therapist_client_id', _relationship_id)
  );

  DELETE FROM public.notifications
   WHERE user_id = _uid
     AND kind = 'therapist_invitation'
     AND (
       route = '/invite/' || _token
       OR route = '/invitations'
       OR data->>'invitation_id' = _inv.id::text
       OR body ILIKE '%' || _token || '%'
     );

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
  VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_accepted');

  RETURN jsonb_build_object(
    'ok', true,
    'therapist_user_id', _inv.therapist_user_id,
    'therapist_client_id', _relationship_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_client_invitation(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.decline_client_invitation(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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

  SELECT * INTO _inv
  FROM public.client_invitations
  WHERE token = _token
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF _inv.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;

  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations
       SET status = 'expired', responded_at = COALESCE(responded_at, now())
     WHERE id = _inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF lower(_inv.invited_email) <> lower(_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.client_invitations
     SET status = 'declined',
         responded_at = now(),
         invited_user_id = _uid
   WHERE id = _inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client')
    INTO _client_name
  FROM public.profiles
  WHERE id = _uid;

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (
    _inv.therapist_user_id,
    'client_declined_invite',
    'Invitation declined',
    COALESCE(_client_name, 'A client') || ' declined your invitation.',
    '/therapist?tab=clients',
    jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid)
  );

  DELETE FROM public.notifications
   WHERE user_id = _uid
     AND kind = 'therapist_invitation'
     AND (
       route = '/invite/' || _token
       OR route = '/invitations'
       OR data->>'invitation_id' = _inv.id::text
       OR body ILIKE '%' || _token || '%'
     );

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
  VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_declined');

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.decline_client_invitation(text) TO authenticated;

DROP FUNCTION IF EXISTS public.lookup_invite_token(uuid);
DROP FUNCTION IF EXISTS public.lookup_invite_token(text);

CREATE OR REPLACE FUNCTION public.lookup_invite_token(p_token text)
RETURNS TABLE(
  therapist_user_id uuid,
  used_by uuid,
  expires_at timestamptz,
  therapist_display_name text,
  therapist_photo_url text,
  therapist_modality text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    t.therapist_user_id,
    t.used_by,
    t.expires_at,
    COALESCE(p.public_display_name, p.nickname, 'Your therapist')::text AS therapist_display_name,
    COALESCE(p.public_photo_url, p.therapist_avatar_url)::text AS therapist_photo_url,
    COALESCE(p.public_modality, p.practice_modality)::text AS therapist_modality
  FROM public.therapist_invite_tokens t
  LEFT JOIN public.profiles p ON p.id = t.therapist_user_id
  WHERE t.token = p_token
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.lookup_invite_token(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
  v_relationship_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token
  FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  UPDATE public.therapist_invite_tokens
     SET used_by = auth.uid()
   WHERE token = p_token;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET
    status = 'active',
    connected_at = COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO v_relationship_id;

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (
    v_therapist_id,
    'client_accepted_invite',
    'Invitation accepted',
    'A client accepted your invitation.',
    '/therapist?tab=clients',
    jsonb_build_object('client_user_id', auth.uid(), 'therapist_client_id', v_relationship_id, 'legacy_token', p_token)
  );

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
  VALUES (auth.uid(), v_therapist_id, 'client', 'legacy_invitation_accepted');

  RETURN v_therapist_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_invite_token(text) TO authenticated;