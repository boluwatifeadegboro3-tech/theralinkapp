CREATE OR REPLACE FUNCTION public.ensure_own_profile()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  INSERT INTO public.profiles (id, email)
  SELECT u.id, COALESCE(u.email, u.id::text || '@placeholder.local')
  FROM auth.users u
  WHERE u.id = auth.uid()
  ON CONFLICT (id) DO NOTHING;
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_own_profile() TO authenticated;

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
$$;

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
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t WHERE t.token=p_token FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by=auth.uid() WHERE token=p_token;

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
$$;

CREATE OR REPLACE FUNCTION public.redeem_invite_code(_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_raw text;
  v_candidate text;
  v_hex text;
  v_count int;
  v_token text;
  v_therapist uuid;
  v_result jsonb;
  v_name text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  v_raw := btrim(COALESCE(_code, ''));
  IF v_raw = '' THEN RETURN jsonb_build_object('ok', false, 'error', 'empty'); END IF;

  v_candidate := COALESCE(
    (regexp_match(v_raw, '(?:invite|join)/([A-Za-z0-9_-]{6,})'))[1],
    v_raw
  );
  v_candidate := btrim(regexp_replace(v_candidate, '[?#].*$', ''));

  v_result := public.accept_client_invitation(v_candidate);
  IF COALESCE((v_result->>'ok')::boolean, false) THEN
    v_therapist := (v_result->>'therapist_user_id')::uuid;
  ELSIF COALESCE(v_result->>'error', '') NOT IN ('not_found', '') THEN
    RETURN v_result;
  END IF;

  IF v_therapist IS NULL THEN
    v_hex := lower(regexp_replace(v_candidate, '[^a-fA-F0-9]', '', 'g'));

    SELECT t.token INTO v_token
    FROM public.therapist_invite_tokens t
    WHERE t.token = v_hex AND t.expires_at > now() AND (t.used_by IS NULL OR t.used_by = auth.uid());

    IF v_token IS NULL AND length(v_hex) >= 6 THEN
      SELECT count(*), max(t.token) INTO v_count, v_token
      FROM public.therapist_invite_tokens t
      WHERE t.expires_at > now()
        AND (t.used_by IS NULL OR t.used_by = auth.uid())
        AND right(t.token, length(v_hex)) = v_hex;
      IF v_count <> 1 THEN v_token := NULL; END IF;
    END IF;

    IF v_token IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'error', 'not_found');
    END IF;

    v_therapist := public.accept_invite_token(v_token);
  END IF;

  SELECT COALESCE(public_display_name, nickname, 'your therapist') INTO v_name
  FROM public.profiles WHERE id = v_therapist;

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', v_therapist, 'therapist_name', v_name);
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('ok', false, 'error', 'not_found');
END;
$$;

GRANT EXECUTE ON FUNCTION public.redeem_invite_code(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.accept_client_therapist_invite(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _inv public.client_therapist_invites%ROWTYPE;
  _rel uuid;
  _therapist_name text;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT * INTO _inv FROM public.client_therapist_invites WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;

  IF _inv.status = 'accepted' AND _inv.accepted_by_user_id = _uid THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'client_user_id', _inv.client_user_id);
  END IF;
  IF _inv.status NOT IN ('pending', 'sent') THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;

  IF NOT public.is_verified_therapist(_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_a_verified_therapist');
  END IF;

  PERFORM public.ensure_own_profile();

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_uid, _inv.client_user_id, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _rel;

  UPDATE public.client_therapist_invites
     SET status='accepted', accepted_at=now(), accepted_by_user_id=_uid
   WHERE id=_inv.id;

  SELECT COALESCE(public_display_name, nickname, 'Your therapist') INTO _therapist_name
  FROM public.profiles WHERE id = _uid;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.client_user_id, 'therapist_accepted_invite', 'Your therapist joined',
      COALESCE(_therapist_name, 'Your therapist') || ' accepted your invitation on Theralink.', '/my-therapist',
      jsonb_build_object('therapist_user_id', _uid, 'therapist_client_id', _rel));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_inv.client_user_id, _uid, 'client', 'client_invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN jsonb_build_object('ok', true, 'client_user_id', _inv.client_user_id, 'therapist_client_id', _rel);
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_client_therapist_invite(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.lookup_client_therapist_invite(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _inv public.client_therapist_invites%ROWTYPE;
  _client_name text;
BEGIN
  SELECT * INTO _inv FROM public.client_therapist_invites WHERE token = _token;
  IF NOT FOUND THEN RETURN jsonb_build_object('found', false); END IF;

  SELECT COALESCE(nickname, 'A client') INTO _client_name FROM public.profiles WHERE id = _inv.client_user_id;

  RETURN jsonb_build_object(
    'found', true,
    'status', _inv.status,
    'therapist_email', _inv.therapist_email,
    'therapist_name', _inv.therapist_name,
    'note', _inv.note,
    'client_name', _client_name
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.lookup_client_therapist_invite(text) TO authenticated, anon;