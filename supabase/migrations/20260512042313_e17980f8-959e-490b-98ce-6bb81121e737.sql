
-- 1. Therapist global toggle (default off)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS allow_client_messaging boolean NOT NULL DEFAULT false;

-- 2. Per-client override
ALTER TABLE public.therapist_clients
  ADD COLUMN IF NOT EXISTS messaging_disabled boolean NOT NULL DEFAULT false;

-- 3. Risk flag columns on messages
ALTER TABLE public.therapist_client_messages
  ADD COLUMN IF NOT EXISTS risk_flagged boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS risk_terms text[] NOT NULL DEFAULT '{}';

-- 4. Tighten client INSERT policy to require therapist opt-in
DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = therapist_client_messages.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND p.allow_client_messaging = true
      AND tc.messaging_disabled = false
  )
);

-- 5. RPC: can this client message right now?
CREATE OR REPLACE FUNCTION public.client_messaging_status(p_therapist_client_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_allowed boolean := false;
  v_reason text := 'not_connected';
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'unauthenticated');
  END IF;

  SELECT
    (p.allow_client_messaging AND NOT tc.messaging_disabled),
    CASE
      WHEN tc.status <> 'active' THEN 'inactive'
      WHEN NOT p.allow_client_messaging THEN 'therapist_disabled_global'
      WHEN tc.messaging_disabled THEN 'therapist_disabled_for_client'
      ELSE 'ok'
    END
  INTO v_allowed, v_reason
  FROM therapist_clients tc
  JOIN profiles p ON p.id = tc.therapist_user_id
  WHERE tc.id = p_therapist_client_id
    AND tc.client_user_id = auth.uid();

  RETURN jsonb_build_object('allowed', COALESCE(v_allowed, false), 'reason', COALESCE(v_reason, 'not_connected'));
END;
$$;

-- 6. RPC: tag a message + raise a safeguarding risk_flag
CREATE OR REPLACE FUNCTION public.flag_client_message_risk(p_message_id uuid, p_terms text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sender uuid;
  v_terms text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT sender_id INTO v_sender
  FROM therapist_client_messages
  WHERE id = p_message_id;

  IF v_sender IS NULL OR v_sender <> auth.uid() THEN
    RAISE EXCEPTION 'Cannot flag a message you did not send';
  END IF;

  UPDATE therapist_client_messages
  SET risk_flagged = true,
      risk_terms = COALESCE(p_terms, '{}')
  WHERE id = p_message_id;

  v_terms := array_to_string(COALESCE(p_terms, ARRAY[]::text[]), ', ');

  INSERT INTO risk_flags (user_id, reason, resolved)
  VALUES (auth.uid(), 'Crisis language in therapist message: ' || COALESCE(v_terms, 'unspecified'), false);
END;
$$;
