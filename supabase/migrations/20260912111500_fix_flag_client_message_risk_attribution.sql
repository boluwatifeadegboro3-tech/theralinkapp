-- flag_client_message_risk always inserted the risk_flags row against
-- auth.uid() — the message SENDER. useTherapistClientChat's sendMessage
-- is shared by both client and therapist chat UIs and calls this RPC for
-- either sender, so when a THERAPIST's own message tripped the crisis
-- scanner, the flag landed against the therapist's own account. The
-- notify_therapist_of_risk_flag trigger then looked up
-- therapist_clients WHERE client_user_id = <therapist's id>, found
-- nothing, and no one was ever alerted — the safeguard silently no-op'd
-- for that direction.
--
-- Fix: always attribute the flag to the CLIENT in the conversation,
-- regardless of which side sent the risky message, so the existing
-- notify_therapist_of_risk_flag pipeline can always find who to alert.
CREATE OR REPLACE FUNCTION public.flag_client_message_risk(p_message_id uuid, p_terms text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sender uuid;
  v_tc_id uuid;
  v_client_id uuid;
  v_terms text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT sender_id, therapist_client_id INTO v_sender, v_tc_id
  FROM therapist_client_messages
  WHERE id = p_message_id;

  IF v_sender IS NULL OR v_sender <> auth.uid() THEN
    RAISE EXCEPTION 'Cannot flag a message you did not send';
  END IF;

  SELECT client_user_id INTO v_client_id
  FROM therapist_clients
  WHERE id = v_tc_id;

  IF v_client_id IS NULL THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;

  UPDATE therapist_client_messages
  SET risk_flagged = true,
      risk_terms = COALESCE(p_terms, '{}')
  WHERE id = p_message_id;

  v_terms := array_to_string(COALESCE(p_terms, ARRAY[]::text[]), ', ');

  INSERT INTO risk_flags (user_id, reason, resolved)
  VALUES (
    v_client_id,
    CASE
      WHEN v_client_id = auth.uid()
        THEN 'Crisis language in client message: ' || COALESCE(v_terms, 'unspecified')
      ELSE 'Crisis language in a therapist message to this client: ' || COALESCE(v_terms, 'unspecified')
    END,
    false
  );
END;
$$;
