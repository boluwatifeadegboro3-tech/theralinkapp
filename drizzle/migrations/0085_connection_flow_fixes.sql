-- Connection flow fixes.
--
-- 1. Clients could not send messages. The INSERT policy joined the
--    therapist's profiles row to read quiet hours, but clients cannot read
--    their therapist's profile, so the check always failed. A definer helper
--    now answers "may this client message on this connection right now?"
--    with exactly the same rules.
-- 2. Screens listen for live changes to sessions, offered times, payments,
--    topics and intake forms, but those tables were never added to the
--    realtime publication, so nothing showed until a refresh.
-- 3. Intake forms sent with a request that was later accepted are linked to
--    the connection (a no-op where already linked), so the client is never
--    asked to fill the form in again.
-- 4. The therapist's view of a shared check-in also returns Theralink's
--    closing reply, so the whole conversation is shown.

CREATE OR REPLACE FUNCTION public.client_can_message(p_therapist_client_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    LEFT JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = p_therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND tc.messaging_disabled = false
      AND tc.is_locked_by_billing = false
      AND NOT public.is_within_quiet_hours(p.messaging_quiet_hours)
  );
$$;

REVOKE ALL ON FUNCTION public.client_can_message(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_can_message(uuid) TO authenticated;

DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND public.client_can_message(therapist_client_id)
);

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'therapist_client_video_sessions',
    'session_slot_proposals',
    'session_requests',
    'session_charges',
    'session_agenda_items',
    'client_intake_forms',
    'therapist_assignments',
    'therapist_clients',
    'client_requests'
  ] LOOP
    IF to_regclass('public.' || t) IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;

WITH pick AS (
  SELECT DISTINCT ON (tc.id) f.id AS form_id, tc.id AS tc_id
  FROM public.client_intake_forms f
  JOIN public.client_requests cr ON cr.id = f.client_request_id
  JOIN public.therapist_clients tc
    ON tc.therapist_user_id = cr.therapist_user_id
   AND tc.client_user_id = cr.client_user_id
  WHERE cr.status = 'accepted'
    AND f.therapist_client_id IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM public.client_intake_forms other
      WHERE other.therapist_client_id = tc.id
    )
  ORDER BY tc.id, f.submitted_at DESC NULLS LAST
)
UPDATE public.client_intake_forms f
SET therapist_client_id = pick.tc_id
FROM pick
WHERE f.id = pick.form_id;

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
