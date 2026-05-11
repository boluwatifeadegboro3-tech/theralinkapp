
-- profiles columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_nudge_time text,
  ADD COLUMN IF NOT EXISTS has_demo_client boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS lifecycle_email_state jsonb NOT NULL DEFAULT '{}'::jsonb;

-- is_demo flags
ALTER TABLE public.therapist_clients ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.external_clients ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.therapist_client_messages ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.therapist_client_video_sessions ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.check_ins ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

-- seed_demo_client RPC
CREATE OR REPLACE FUNCTION public.seed_demo_client(p_therapist_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_demo_id uuid;
  v_existing boolean;
BEGIN
  -- Auth check
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  SELECT has_demo_client INTO v_existing FROM profiles WHERE id = p_therapist_id;
  IF v_existing THEN
    SELECT id INTO v_demo_id FROM external_clients
      WHERE therapist_user_id = p_therapist_id AND is_demo = true
      LIMIT 1;
    RETURN v_demo_id;
  END IF;

  INSERT INTO external_clients (therapist_user_id, display_name, email, is_demo)
  VALUES (p_therapist_id, 'Alex Rivera (Demo)', 'demo+' || p_therapist_id || '@theralinkapp.me', true)
  RETURNING id INTO v_demo_id;

  UPDATE profiles SET has_demo_client = true WHERE id = p_therapist_id;

  RETURN v_demo_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.seed_demo_client(uuid) TO authenticated;

-- Dismiss demo: deletes all demo rows for a therapist; keeps has_demo_client = true so we don't re-seed.
CREATE OR REPLACE FUNCTION public.dismiss_demo_client(p_therapist_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  DELETE FROM therapist_client_messages WHERE is_demo = true
    AND (therapist_user_id = p_therapist_id);
  DELETE FROM therapist_client_video_sessions WHERE is_demo = true
    AND (therapist_user_id = p_therapist_id);
  DELETE FROM therapist_clients WHERE is_demo = true AND therapist_user_id = p_therapist_id;
  DELETE FROM external_clients WHERE is_demo = true AND therapist_user_id = p_therapist_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.dismiss_demo_client(uuid) TO authenticated;
