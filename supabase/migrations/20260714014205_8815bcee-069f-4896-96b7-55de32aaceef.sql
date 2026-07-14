
-- RPC: get or create a fresh, unused, unexpired invite token for the current therapist.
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

  IF NOT public.has_role(v_uid, 'therapist') THEN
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

GRANT EXECUTE ON FUNCTION public.get_or_create_invite_token() TO authenticated;

-- RPC: rotate (invalidate current + issue new) invite token for the current therapist.
CREATE OR REPLACE FUNCTION public.rotate_invite_token()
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

  IF NOT public.has_role(v_uid, 'therapist') THEN
    RAISE EXCEPTION 'Only therapists can rotate invite links';
  END IF;

  -- Expire all outstanding unused tokens for this therapist
  UPDATE public.therapist_invite_tokens
  SET expires_at = now()
  WHERE therapist_user_id = v_uid
    AND used_by IS NULL
    AND expires_at > now();

  INSERT INTO public.therapist_invite_tokens (therapist_user_id)
  VALUES (v_uid)
  RETURNING token INTO v_token;

  RETURN v_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.rotate_invite_token() TO authenticated;

-- RPC: resolve a short code (last 8 hex chars) to a full unused, unexpired token.
CREATE OR REPLACE FUNCTION public.resolve_invite_short_code(p_code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code text;
  v_token text;
  v_count int;
BEGIN
  v_code := lower(regexp_replace(coalesce(p_code, ''), '[^a-f0-9]', '', 'g'));

  IF length(v_code) < 6 THEN
    RETURN NULL;
  END IF;

  SELECT count(*), max(t.token)
  INTO v_count, v_token
  FROM public.therapist_invite_tokens t
  WHERE t.used_by IS NULL
    AND t.expires_at > now()
    AND right(t.token, length(v_code)) = v_code;

  IF v_count = 1 THEN
    RETURN v_token;
  END IF;

  RETURN NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION public.resolve_invite_short_code(text) TO authenticated;
