DROP FUNCTION IF EXISTS public.lookup_invite_token(uuid);
CREATE OR REPLACE FUNCTION public.lookup_invite_token(p_token text)
RETURNS TABLE(therapist_user_id uuid, used_by uuid, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT t.therapist_user_id, t.used_by, t.expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token
  LIMIT 1;
END;
$$;
GRANT EXECUTE ON FUNCTION public.lookup_invite_token(text) TO anon, authenticated;

DROP FUNCTION IF EXISTS public.accept_invite_token(uuid);
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
BEGIN
  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  UPDATE public.therapist_invite_tokens
     SET used_by = auth.uid()
   WHERE token = p_token;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT DO NOTHING;

  RETURN v_therapist_id;
END;
$$;
GRANT EXECUTE ON FUNCTION public.accept_invite_token(text) TO authenticated;