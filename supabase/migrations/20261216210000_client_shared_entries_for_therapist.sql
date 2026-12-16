-- Shared tab in the therapist's client workspace.
--
-- Returns what a client chose to share with their therapist, newest first:
-- check-ins (feeling words and the client's own note only; no mood, stress,
-- sleep or energy numbers) and finished writing and practices
-- (user_tool_entries), plus captured moments' words (never the audio file).
-- Only rows with is_shared_with_therapist = true are
-- returned, so private entries never leave the database.
--
-- Same guards as the other therapist reads: the caller must be the therapist,
-- with an active connection to the client, and every read is audit-logged.

CREATE OR REPLACE FUNCTION public.get_client_shared_entries_for_therapist(
  p_client_id uuid,
  p_before timestamptz DEFAULT NULL,
  p_limit integer DEFAULT 20
)
RETURNS TABLE(
  id uuid,
  kind text,
  tool_type text,
  feeling_tags text[],
  reflection_text text,
  entry_data jsonb,
  created_at timestamptz,
  before_connection boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
#variable_conflict use_column
DECLARE
  _connected_at timestamptz;
  _limit integer := LEAST(GREATEST(COALESCE(p_limit, 20), 1), 50);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT tc.connected_at INTO _connected_at
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = auth.uid()
    AND tc.client_user_id = p_client_id
    AND tc.status = 'active'
  ORDER BY tc.connected_at DESC NULLS LAST
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship' USING ERRCODE = '42501';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'user_tool_entries',
    'THERAPIST_VIEW',
    p_client_id,
    auth.uid(),
    jsonb_build_object(
      'access_type', 'therapist_client_view',
      'client_id', p_client_id,
      'data_type', 'shared_entries',
      'timestamp', now()
    )
  );

  RETURN QUERY
  SELECT * FROM (
    SELECT
      ci.id,
      'check_in'::text AS kind,
      NULL::text AS tool_type,
      ci.feeling_tags,
      ci.reflection_text,
      NULL::jsonb AS entry_data,
      ci.created_at,
      (_connected_at IS NOT NULL AND ci.created_at < _connected_at) AS before_connection
    FROM check_ins ci
    WHERE ci.user_id = p_client_id
      AND ci.is_shared_with_therapist = true
      AND (p_before IS NULL OR ci.created_at < p_before)
    UNION ALL
    SELECT
      ute.id,
      'tool'::text AS kind,
      ute.tool_type,
      NULL::text[] AS feeling_tags,
      NULL::text AS reflection_text,
      ute.entry_data::jsonb,
      ute.created_at,
      (_connected_at IS NOT NULL AND ute.created_at < _connected_at) AS before_connection
    FROM user_tool_entries ute
    WHERE ute.user_id = p_client_id
      AND ute.is_shared_with_therapist = true
      AND ute.completed_at IS NOT NULL
      AND ute.dismissed_at IS NULL
      AND (p_before IS NULL OR ute.created_at < p_before)
    UNION ALL
    SELECT
      cm.id,
      'capture'::text AS kind,
      NULL::text AS tool_type,
      NULL::text[] AS feeling_tags,
      COALESCE(NULLIF(btrim(cm.text), ''), cm.audio_transcript) AS reflection_text,
      NULL::jsonb AS entry_data,
      cm.created_at,
      (_connected_at IS NOT NULL AND cm.created_at < _connected_at) AS before_connection
    FROM captured_moments cm
    WHERE cm.user_id = p_client_id
      AND cm.is_shared_with_therapist = true
      AND COALESCE(NULLIF(btrim(cm.text), ''), cm.audio_transcript) IS NOT NULL
      AND (p_before IS NULL OR cm.created_at < p_before)
  ) shared
  ORDER BY shared.created_at DESC
  LIMIT _limit;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_client_shared_entries_for_therapist(uuid, timestamptz, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_client_shared_entries_for_therapist(uuid, timestamptz, integer) TO authenticated;
