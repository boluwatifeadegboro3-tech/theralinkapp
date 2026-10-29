-- Crisis-language flagging on therapist_client_messages was entirely
-- client-initiated: the frontend scans the text itself, inserts the
-- message, and THEN makes a separate "best-effort" call to
-- flag_client_message_risk — whose failure is only console.warn'd, never
-- retried. A network blip, a modified client, or just the RPC call never
-- firing means a message containing crisis language can land completely
-- unflagged, with nothing else that would ever catch it. The insert itself
-- also never set risk_flagged, which is what made
-- notify_client_new_message's `IF NEW.risk_flagged THEN RETURN NEW` suppression
-- dead code (20260520050817_...sql) — it could never see a flagged row at
-- insert time.
--
-- This moves the scan server-side, onto the insert itself, as a BEFORE
-- INSERT trigger: every message is scanned the same way regardless of which
-- client sent it or whether any follow-up call happens. Keyword lists
-- mirror src/lib/riskDetection.ts's scanForCrisisLanguage exactly (and its
-- note that these are kept in sync by hand with
-- supabase/functions/_shared/risk-keywords.ts) — update all three together.

CREATE OR REPLACE FUNCTION public.scan_text_for_risk(p_text text)
RETURNS TABLE(flagged boolean, terms text[])
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  CRISIS_KEYWORDS CONSTANT text[] := ARRAY[
    'suicide', 'suicidal', 'kill myself', 'kill me', 'end my life', 'end it all',
    'end it', 'can''t go on', 'cannot go on', 'want to die', 'wanna die',
    'hurt myself', 'no reason to live', 'better off dead',
    'self-harm', 'self harm', 'selfharm', 'cut myself', 'overdose',
    'raped', 'rape', 'sexual assault', 'abused me', 'abusing me',
    'he hits me', 'she hits me', 'beats me', 'beating me',
    'not safe at home', 'not safe right now', 'i am in danger', 'i''m in danger',
    'threatened to kill', 'going to hurt me', 'he is here', 'she is here'
  ];
  HARM_TO_OTHERS_KEYWORDS CONSTANT text[] := ARRAY[
    'kill him', 'kill her', 'kill them', 'want to kill him', 'want to kill her',
    'want to kill them', 'going to kill him', 'going to kill her', 'going to kill them',
    'want to hurt him', 'want to hurt her', 'want to hurt them',
    'going to hurt him', 'going to hurt her', 'going to hurt them',
    'want to hurt someone', 'going to hurt someone',
    'he deserves to die', 'she deserves to die', 'they deserve to die'
  ];
  HISTORICAL_MARKERS CONSTANT text[] := ARRAY[
    'was raped', 'was assaulted', 'was abused', 'used to', 'years ago',
    'when i was a child', 'as a child', 'happened to me', 'survivor of',
    'in the past', 'growing up'
  ];
  ACUTE_OVERRIDE_KEYWORDS CONSTANT text[] := ARRAY[
    'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
    'hurt myself', 'overdose'
  ];
  ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS CONSTANT text[] := ARRAY[
    'kill him', 'kill her', 'kill them', 'want to kill him', 'want to kill her',
    'want to kill them', 'going to kill him', 'going to kill her', 'going to kill them'
  ];
  v_lower text;
  v_segments text[];
  v_segment text;
  v_self_hits text[] := '{}';
  v_other_hits text[] := '{}';
  v_is_historical boolean;
  v_self_pool text[];
  v_other_pool text[];
  v_kw text;
BEGIN
  IF p_text IS NULL OR p_text = '' THEN
    RETURN QUERY SELECT false, ARRAY[]::text[];
    RETURN;
  END IF;

  v_lower := lower(p_text);
  -- Historical-marker check runs per sentence, not over the whole text, so a
  -- past-tense disclosure elsewhere in the message can't suppress detection
  -- of an unrelated, present-tense danger phrase — matches
  -- scanForCrisisLanguage's own segment-by-segment approach.
  v_segments := regexp_split_to_array(v_lower, '[.!?\n]+');

  FOREACH v_segment IN ARRAY v_segments LOOP
    v_segment := trim(v_segment);
    CONTINUE WHEN v_segment = '';

    v_is_historical := false;
    FOREACH v_kw IN ARRAY HISTORICAL_MARKERS LOOP
      IF position(v_kw IN v_segment) > 0 THEN
        v_is_historical := true;
        EXIT;
      END IF;
    END LOOP;

    IF v_is_historical THEN
      v_self_pool := ACUTE_OVERRIDE_KEYWORDS;
      v_other_pool := ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS;
    ELSE
      v_self_pool := CRISIS_KEYWORDS;
      v_other_pool := HARM_TO_OTHERS_KEYWORDS;
    END IF;

    FOREACH v_kw IN ARRAY v_self_pool LOOP
      IF position(v_kw IN v_segment) > 0 AND NOT (v_kw = ANY(v_self_hits)) THEN
        v_self_hits := array_append(v_self_hits, v_kw);
      END IF;
    END LOOP;
    FOREACH v_kw IN ARRAY v_other_pool LOOP
      IF position(v_kw IN v_segment) > 0 AND NOT (v_kw = ANY(v_other_hits)) THEN
        v_other_hits := array_append(v_other_hits, v_kw);
      END IF;
    END LOOP;
  END LOOP;

  RETURN QUERY SELECT
    (COALESCE(array_length(v_self_hits, 1), 0) > 0 OR COALESCE(array_length(v_other_hits, 1), 0) > 0),
    v_self_hits || v_other_hits;
END;
$$;

-- BEFORE INSERT so risk_flagged/risk_terms are set on the row itself (no
-- extra UPDATE needed, and notify_client_new_message's existing
-- `IF NEW.risk_flagged` suppression starts actually working). SECURITY
-- DEFINER so it can write into risk_flags regardless of the sender's own
-- RLS grants, same as flag_client_message_risk already does — and the
-- attribution logic below mirrors that function's Sep-12 fix: always
-- credit the flag to the CLIENT side of the conversation, whichever side
-- actually sent the risky message, so notify_therapist_of_risk_flag can
-- always find a therapist_clients row to alert from.
CREATE OR REPLACE FUNCTION public.auto_flag_risky_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_flagged boolean;
  v_terms text[];
  v_client_id uuid;
BEGIN
  SELECT flagged, terms INTO v_flagged, v_terms FROM public.scan_text_for_risk(NEW.content);

  IF NOT v_flagged THEN
    RETURN NEW;
  END IF;

  NEW.risk_flagged := true;
  NEW.risk_terms := v_terms;

  SELECT client_user_id INTO v_client_id
  FROM public.therapist_clients
  WHERE id = NEW.therapist_client_id;

  IF v_client_id IS NOT NULL THEN
    INSERT INTO public.risk_flags (user_id, reason, resolved)
    VALUES (
      v_client_id,
      CASE
        WHEN v_client_id = NEW.sender_id
          THEN 'Crisis language in client message: ' || array_to_string(v_terms, ', ')
        ELSE 'Crisis language in a therapist message to this client: ' || array_to_string(v_terms, ', ')
      END,
      false
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_flag_risky_message ON public.therapist_client_messages;
CREATE TRIGGER trg_auto_flag_risky_message
BEFORE INSERT ON public.therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION public.auto_flag_risky_message();
