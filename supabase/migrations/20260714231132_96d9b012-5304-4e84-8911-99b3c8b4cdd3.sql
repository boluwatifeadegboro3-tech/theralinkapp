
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

GRANT EXECUTE ON FUNCTION public.get_or_create_invite_token() TO authenticated;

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

  IF NOT (
    public.has_role(v_uid, 'therapist')
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid AND intent_role = 'therapist')
  ) THEN
    RAISE EXCEPTION 'Only therapists can rotate invite links';
  END IF;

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
