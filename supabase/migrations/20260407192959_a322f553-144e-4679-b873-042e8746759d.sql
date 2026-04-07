
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
BEGIN
  -- Look up the token
  SELECT t.therapist_user_id, t.used_by, t.expires_at
  INTO v_therapist_id, v_used_by, v_expires_at
  FROM therapist_invite_tokens t
  WHERE t.token = p_token;

  IF v_therapist_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite token';
  END IF;

  IF v_used_by IS NOT NULL THEN
    RAISE EXCEPTION 'Token already used';
  END IF;

  IF v_expires_at < now() THEN
    RAISE EXCEPTION 'Token expired';
  END IF;

  -- Mark token as used
  UPDATE therapist_invite_tokens
  SET used_by = auth.uid()
  WHERE token = p_token;

  -- Create therapist-client connection (ignore duplicate)
  INSERT INTO therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT DO NOTHING;

  RETURN v_therapist_id;
END;
$$;
