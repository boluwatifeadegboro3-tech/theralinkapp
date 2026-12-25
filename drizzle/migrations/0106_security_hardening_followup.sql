-- Follow-up to 20261225100000. Safe to run more than once.

-- 1. Opening a single shared entry also refuses entries the client removed
--    (the list and the table rule already did).
CREATE OR REPLACE FUNCTION public.get_client_shared_entry_for_therapist(p_client_id uuid, p_kind text, p_entry_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
      'helped', ci.helped_response,
      'reflection', ci.reflection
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
      AND ute.is_shared_with_therapist = true
      AND ute.dismissed_at IS NULL;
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

-- 2. The waitlist is ordered by when someone joined it, so that time cannot be
--    chosen by the person writing the row.
CREATE OR REPLACE FUNCTION public.block_direct_self_activation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF NEW.status = 'active'::circle_member_status
       AND NEW.user_id = auth.uid()
       AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status OR OLD.user_id IS DISTINCT FROM NEW.user_id) THEN
      RAISE EXCEPTION 'Join a circle from the Circles page, not by editing your own membership' USING ERRCODE = '42501';
    END IF;
    IF TG_OP = 'INSERT' THEN
      NEW.joined_at := now();
    ELSE
      NEW.joined_at := OLD.joined_at;
    END IF;
  END IF;
  RETURN NEW;
END $$;
