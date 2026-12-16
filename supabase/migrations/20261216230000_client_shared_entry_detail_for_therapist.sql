-- Shared tab detail: one shared entry, in full, for the client's therapist.
--
-- Check-ins return the conversation (question and answer turns), the
-- client's words, feeling words, body areas, the plan and whether it helped.
-- Mood, stress, sleep, energy and wellbeing numbers are never returned.
-- Writing and practices return everything the client entered. Captured
-- moments return their words, never the audio file.
--
-- Same guards as get_client_shared_entries_for_therapist: the caller must be
-- the therapist of an active connection, the entry must be shared, and every
-- read is audit-logged.

CREATE OR REPLACE FUNCTION public.get_client_shared_entry_for_therapist(
  p_client_id uuid,
  p_kind text,
  p_entry_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _out jsonb;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
      AND tc.client_user_id = p_client_id
      AND tc.status = 'active'
  ) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship' USING ERRCODE = '42501';
  END IF;

  IF p_kind = 'check_in' THEN
    SELECT jsonb_build_object(
      'kind', 'check_in',
      'created_at', ci.created_at,
      'turns', COALESCE(ci.additional_notes -> 'turns', '[]'::jsonb),
      'opening_question', ci.opening_question,
      'opening_answer', ci.opening_answer,
      'one_sentence', ci.one_sentence,
      'prompt_response', ci.prompt_response,
      'free_text', ci.free_text,
      'trigger_text', ci.trigger_text,
      'feeling_words', COALESCE(to_jsonb(ci.mood_words), to_jsonb(ci.feeling_tags)),
      'own_word', ci.mood_word_custom,
      'body_zones', to_jsonb(ci.body_zones),
      'carrying', ci.carrying_tag,
      'plan', COALESCE(ci.next_steps -> 'steps', '[]'::jsonb),
      'helped', ci.helped_response
    ) INTO _out
    FROM check_ins ci
    WHERE ci.id = p_entry_id
      AND ci.user_id = p_client_id
      AND ci.is_shared_with_therapist = true;
  ELSIF p_kind = 'tool' THEN
    SELECT jsonb_build_object(
      'kind', 'tool',
      'created_at', ute.created_at,
      'completed_at', ute.completed_at,
      'tool_type', ute.tool_type,
      'entry_data', ute.entry_data::jsonb
    ) INTO _out
    FROM user_tool_entries ute
    WHERE ute.id = p_entry_id
      AND ute.user_id = p_client_id
      AND ute.is_shared_with_therapist = true;
  ELSIF p_kind = 'capture' THEN
    SELECT jsonb_build_object(
      'kind', 'capture',
      'created_at', cm.created_at,
      'text', cm.text,
      'audio_transcript', cm.audio_transcript
    ) INTO _out
    FROM captured_moments cm
    WHERE cm.id = p_entry_id
      AND cm.user_id = p_client_id
      AND cm.is_shared_with_therapist = true;
  ELSE
    RAISE EXCEPTION 'Unknown entry kind' USING ERRCODE = '22023';
  END IF;

  IF _out IS NULL THEN
    RETURN NULL;
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    CASE p_kind WHEN 'check_in' THEN 'check_ins' WHEN 'tool' THEN 'user_tool_entries' ELSE 'captured_moments' END,
    'THERAPIST_VIEW',
    p_entry_id,
    auth.uid(),
    jsonb_build_object(
      'access_type', 'therapist_client_view',
      'client_id', p_client_id,
      'data_type', 'shared_entry_detail',
      'timestamp', now()
    )
  );

  RETURN _out;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_client_shared_entry_for_therapist(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_client_shared_entry_for_therapist(uuid, text, uuid) TO authenticated;
