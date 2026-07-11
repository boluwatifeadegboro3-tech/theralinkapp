-- 1) get_dashboard_data: reject if caller is not the target user
CREATE OR REPLACE FUNCTION public.get_dashboard_data(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  result json;
  ninety_days_ago timestamptz := now() - interval '90 days';
  seven_days_ago timestamptz := now() - interval '7 days';
  fourteen_days_ago timestamptz := now() - interval '14 days';
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT json_build_object(
    'checkIns', (
      SELECT COALESCE(json_agg(row_to_json(ci) ORDER BY ci.created_at ASC), '[]'::json)
      FROM (
        SELECT id, mood_int, stress_int, created_at, reflection_text, feeling_tags
        FROM check_ins
        WHERE user_id = p_user_id
        AND created_at >= ninety_days_ago
      ) ci
    ),
    'previousWeekCheckIns', (
      SELECT COALESCE(json_agg(row_to_json(pci) ORDER BY pci.created_at ASC), '[]'::json)
      FROM (
        SELECT id, mood_int, stress_int, created_at, reflection_text, feeling_tags
        FROM check_ins
        WHERE user_id = p_user_id
        AND created_at >= fourteen_days_ago
        AND created_at < seven_days_ago
      ) pci
    ),
    'tracks', (
      SELECT COALESCE(json_agg(row_to_json(t) ORDER BY t.name), '[]'::json)
      FROM (SELECT id, name, description, icon FROM tracks) t
    ),
    'modules', (
      SELECT COALESCE(json_agg(row_to_json(m) ORDER BY m.order_index), '[]'::json)
      FROM (SELECT id, track_id, title, order_index FROM modules WHERE status = 'published') m
    ),
    'completions', (
      SELECT COALESCE(json_agg(row_to_json(mc)), '[]'::json)
      FROM (SELECT module_id, completed_at FROM module_completions WHERE user_id = p_user_id) mc
    ),
    'activeTrackProgress', (
      SELECT row_to_json(utp)
      FROM (
        SELECT track_id, is_active
        FROM user_track_progress
        WHERE user_id = p_user_id AND is_active = true
        LIMIT 1
      ) utp
    ),
    'hasRiskFlag', (
      SELECT EXISTS (
        SELECT 1 FROM risk_flags WHERE user_id = p_user_id AND resolved = false
      )
    )
  ) INTO result;

  RETURN result;
END;
$function$;

-- 2) Inject caller-identity guard into all therapist-facing RPCs.
DO $do$
DECLARE
  fn record;
  body text;
  new_def text;
  guard text := $g$IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

$g$;
BEGIN
  FOR fn IN
    SELECT p.proname, p.oid, l.lanname AS lang
    FROM pg_proc p
    JOIN pg_language l ON l.oid = p.prolang
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname IN (
        'get_client_checkins_for_therapist',
        'get_client_checkins_since_last_session',
        'get_client_risk_flags_for_therapist',
        'get_client_tool_usage_for_therapist',
        'get_client_profile_for_therapist',
        'get_therapist_client_count',
        'get_therapist_earnings',
        'get_client_assessments_for_therapist'
      )
  LOOP
    IF fn.lang <> 'plpgsql' THEN
      CONTINUE;
    END IF;
    body := pg_get_functiondef(fn.oid);
    IF position('auth.uid() <> p_therapist_id' IN body) > 0 THEN
      CONTINUE;
    END IF;
    new_def := regexp_replace(body, E'BEGIN\\s*\\n', E'BEGIN\n  ' || guard, 'n');
    EXECUTE new_def;
    RAISE NOTICE 'Patched %', fn.proname;
  END LOOP;
END
$do$;

-- 3) get_profile_for_moderator: require caller = p_moderator_id
CREATE OR REPLACE FUNCTION public.get_profile_for_moderator(
  p_moderator_id uuid,
  p_user_id uuid
)
RETURNS TABLE(id uuid, nickname text, strikes_count integer, created_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_moderator_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  IF NOT (public.has_role(p_moderator_id, 'moderator'::app_role)
       OR public.has_role(p_moderator_id, 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Unauthorized: Moderator role required' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT p.id, p.nickname, p.strikes_count, p.created_at
  FROM public.profiles p
  WHERE p.id = p_user_id;
END;
$function$;

-- 4) Consolidate circles SELECT policies: drop over-broad moderator-role
--    visibility. Admin FOR ALL policy still allows admins to read, and
--    assigned moderators / members retain their scoped SELECT policies.
DROP POLICY IF EXISTS "Authorized users can view circles" ON public.circles;

-- 5) Explicitly deny anon SELECT on the public booking table.
REVOKE SELECT ON public.public_session_requests FROM anon;

-- 6) Remove duplicate DELETE policy on therapist-documents storage bucket.
DROP POLICY IF EXISTS "Therapists can delete own documents" ON storage.objects;