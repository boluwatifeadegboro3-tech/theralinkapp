-- Make therapist invite links reusable & non-expiring, but auto-rotate a
-- fresh token the moment a client redeems the current one, so the link
-- that was shared can never be reused by a second person.

ALTER TABLE public.therapist_invite_tokens
  ALTER COLUMN expires_at SET DEFAULT (now() + interval '100 years');

-- get_or_create_invite_token: ignore expiry when reusing/creating (rows are
-- effectively non-expiring now; expires_at is only ever set to "now()" by
-- rotate_invite_token as a manual revoke).
CREATE OR REPLACE FUNCTION public.get_or_create_invite_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_token text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT (
    public.has_role(v_uid, 'therapist')
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid AND intent_role = 'therapist')
  ) THEN
    RAISE EXCEPTION 'Only therapists can create invite links';
  END IF;

  SELECT t.token
  INTO v_token
  FROM public.therapist_invite_tokens t
  WHERE t.therapist_user_id = v_uid
    AND t.used_by IS NULL
    AND t.expires_at > now()
  ORDER BY t.created_at DESC
  LIMIT 1;

  IF v_token IS NULL THEN
    INSERT INTO public.therapist_invite_tokens (therapist_user_id)
    VALUES (v_uid)
    RETURNING token INTO v_token;
  END IF;

  RETURN v_token;
END;
$$;

-- accept_invite_token: no expiry check at all (the token is either still
-- unused, or already used — expiry no longer applies). Immediately mint a
-- replacement token for the therapist so the just-used link is dead for
-- everyone from this point on.
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by = auth.uid() WHERE token = p_token;

  -- Auto-rotate: mint a fresh, unused token for the therapist right away so
  -- the link/code just consumed can never be handed to (or reused by)
  -- anyone else, while the therapist's "invite link" UI keeps working.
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
$$;

-- redeem_invite_code: drop the `t.expires_at > now()` guards since tokens
-- are non-expiring now (expiry is only used as a manual "revoked" marker).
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
    WHERE t.token = v_hex AND (t.used_by IS NULL OR t.used_by = auth.uid());

    IF v_token IS NULL AND length(v_hex) >= 6 THEN
      SELECT count(*), max(t.token) INTO v_count, v_token
      FROM public.therapist_invite_tokens t
      WHERE (t.used_by IS NULL OR t.used_by = auth.uid())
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
