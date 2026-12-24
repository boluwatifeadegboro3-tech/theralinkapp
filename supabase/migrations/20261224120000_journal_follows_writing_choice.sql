-- Journal entries follow "Writing and practices", as the app tells people.
--
-- The journal is stored in check_ins, so since 20261222100000 it followed the
-- "Check-ins" switch instead: someone who shared only their check-ins was also
-- sharing their journal, and turning writing off did not hide it.
--
-- 1. Once, before the rule changes: journal entries of anyone who has not
--    chosen to share writing go back to private.
-- 2. New entries, the first choice and the Privacy switches treat the journal
--    as writing.
-- 3. The therapist's Shared list says which rows are journal entries or
--    Moments (in tool_type, which was always empty for these rows).
--
-- Nothing becomes visible that was not before. Safe to run more than once.

DO $$
BEGIN
  IF pg_get_functiondef('public.share_new_entry_by_default()'::regprocedure) NOT LIKE '%journal%' THEN
    UPDATE public.check_ins e SET is_shared_with_therapist = false
    WHERE e.entry_type = 'journal' AND e.is_shared_with_therapist
      AND e.created_at >= public.sharing_default_since()
      AND NOT EXISTS (
        SELECT 1 FROM public.client_privacy_settings s
        WHERE s.user_id = e.user_id AND s.sharing_decided_at IS NOT NULL AND s.share_practices
      );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.share_new_entry_by_default()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_on boolean;
BEGIN
  IF NEW.user_id IS NULL THEN RETURN NEW; END IF;
  SELECT CASE TG_TABLE_NAME
           WHEN 'check_ins' THEN s.share_check_ins
           WHEN 'user_tool_entries' THEN s.share_practices
           WHEN 'captured_moments' THEN s.share_moments
         END
    INTO v_on
  FROM public.client_privacy_settings s
  WHERE s.user_id = NEW.user_id AND s.sharing_decided_at IS NOT NULL;
  -- Journal entries and a Moment's words are kept as check-in rows. On the
  -- Privacy screen both belong to "writing and practices", so they follow that.
  IF TG_TABLE_NAME = 'check_ins' AND to_jsonb(NEW)->>'entry_type' IN ('moment', 'journal') THEN
    SELECT s.share_practices INTO v_on
    FROM public.client_privacy_settings s
    WHERE s.user_id = NEW.user_id AND s.sharing_decided_at IS NOT NULL;
  END IF;
  NEW.is_shared_with_therapist := COALESCE(v_on, false);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.choose_sharing(p_check_ins boolean, p_practices boolean, p_moments boolean, p_include_saved boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_saved boolean := COALESCE(p_include_saved, false) AND (p_check_ins OR p_practices OR p_moments);
  v_first boolean;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;
  IF p_check_ins IS NULL OR p_practices IS NULL OR p_moments IS NULL THEN
    RAISE EXCEPTION 'invalid_choice' USING ERRCODE = '22023';
  END IF;

  INSERT INTO client_privacy_settings (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  UPDATE client_privacy_settings SET
    share_check_ins = p_check_ins,
    share_practices = p_practices,
    share_moments = p_moments,
    sharing_decided_at = now(),
    sharing_from = CASE WHEN v_saved THEN '-infinity'::timestamptz ELSE now() END,
    updated_at = now()
  WHERE user_id = v_uid AND sharing_decided_at IS NULL
  RETURNING true INTO v_first;
  IF v_first IS NOT TRUE THEN RAISE EXCEPTION 'already_chosen' USING ERRCODE = '22023'; END IF;

  IF v_saved THEN
    IF p_check_ins THEN
      UPDATE check_ins SET is_shared_with_therapist = true WHERE user_id = v_uid AND COALESCE(entry_type, 'check_in') NOT IN ('moment', 'journal') AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
    IF p_practices THEN
      UPDATE user_tool_entries SET is_shared_with_therapist = true WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
      UPDATE check_ins SET is_shared_with_therapist = true WHERE user_id = v_uid AND entry_type IN ('moment', 'journal') AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
    IF p_moments THEN
      UPDATE captured_moments SET is_shared_with_therapist = true WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
  END IF;
  RETURN jsonb_build_object('check_ins', p_check_ins, 'practices', p_practices, 'moments', p_moments, 'include_saved', v_saved);
END;
$$;
REVOKE ALL ON FUNCTION public.choose_sharing(boolean, boolean, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.choose_sharing(boolean, boolean, boolean, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.set_client_privacy(p_kind text, p_share boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_hidden integer := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;
  IF p_kind NOT IN ('check_ins', 'practices', 'moments') OR p_share IS NULL THEN
    RAISE EXCEPTION 'invalid_setting' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.client_privacy_settings (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.client_privacy_settings SET
    share_check_ins = CASE WHEN p_kind = 'check_ins' THEN p_share ELSE share_check_ins END,
    share_practices = CASE WHEN p_kind = 'practices' THEN p_share ELSE share_practices END,
    share_moments = CASE WHEN p_kind = 'moments' THEN p_share ELSE share_moments END,
    sharing_from = CASE WHEN sharing_decided_at IS NULL THEN now() ELSE sharing_from END,
    sharing_decided_at = COALESCE(sharing_decided_at, now()),
    updated_at = now()
  WHERE user_id = v_uid;

  IF NOT p_share THEN
    IF p_kind = 'check_ins' THEN
      UPDATE public.check_ins SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND COALESCE(entry_type, 'check_in') NOT IN ('moment', 'journal') AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    ELSIF p_kind = 'practices' THEN
      UPDATE public.check_ins SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND entry_type IN ('moment', 'journal') AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
      UPDATE public.user_tool_entries SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    ELSE
      UPDATE public.captured_moments SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    END IF;
    GET DIAGNOSTICS v_hidden = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('kind', p_kind, 'share', p_share, 'hidden', v_hidden);
END;
$$;
REVOKE ALL ON FUNCTION public.set_client_privacy(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_client_privacy(text, boolean) TO authenticated;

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
      CASE WHEN ci.entry_type IN ('journal', 'moment') THEN ci.entry_type::text END AS tool_type,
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
