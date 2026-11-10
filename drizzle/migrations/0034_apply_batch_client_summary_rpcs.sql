CREATE OR REPLACE FUNCTION public.get_client_profiles_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[]
)
RETURNS TABLE(
  id uuid, nickname text, energy_level text, intensity_level text, timezone text,
  support_goals text[], coping_patterns text[], country text, life_experiences jsonb, custom_focus_areas text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  SELECT 'profiles', 'therapist_client_lookup', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_profile_view')
  FROM public.therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status IN ('active', 'pending');

  RETURN QUERY
  SELECT p.id, p.nickname, p.energy_level, p.intensity_level, p.timezone,
    p.support_goals, p.coping_patterns, p.country, p.life_experiences, p.custom_focus_areas
  FROM public.profiles p
  WHERE p.id IN (
    SELECT tc.client_user_id FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.client_user_id = ANY(p_client_ids)
      AND tc.status IN ('active', 'pending')
  );

  RETURN QUERY
  SELECT ec.id, ec.display_name AS nickname,
    NULL::text, NULL::text, NULL::text, NULL::text[], NULL::text[], NULL::text, NULL::jsonb, NULL::text[]
  FROM public.external_clients ec
  WHERE ec.id IN (
    SELECT tc.external_client_id FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.external_client_id = ANY(p_client_ids)
      AND tc.status IN ('active', 'pending')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_profiles_for_therapist_batch(uuid, uuid[]) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_profiles_for_therapist_batch(uuid, uuid[]) FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[],
  p_limit integer DEFAULT 30
)
RETURNS TABLE(
  client_id uuid, id uuid, mood_int integer, stress_int integer, sleep_quality_int integer,
  energy_level_int integer, feeling_tags text[], reflection_text text, created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit integer := LEAST(COALESCE(p_limit, 30), 100);
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  SELECT 'check_ins', 'THERAPIST_VIEW', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_view', 'client_id', tc.client_user_id, 'timestamp', now())
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status = 'active';

  RETURN QUERY
  SELECT ranked.user_id, ranked.id, ranked.mood_int, ranked.stress_int, ranked.sleep_quality_int,
         ranked.energy_level_int, ranked.feeling_tags, ranked.reflection_text, ranked.created_at
  FROM (
    SELECT ci.user_id, ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
      ci.feeling_tags, ci.reflection_text, ci.created_at,
      ROW_NUMBER() OVER (PARTITION BY ci.user_id ORDER BY ci.created_at DESC) AS rn
    FROM check_ins ci
    WHERE ci.user_id IN (
      SELECT tc.client_user_id FROM therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_id
        AND tc.client_user_id = ANY(p_client_ids)
        AND tc.status = 'active'
    )
    AND ci.is_shared_with_therapist = true
  ) ranked
  WHERE ranked.rn <= v_limit
  ORDER BY ranked.user_id, ranked.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_checkins_for_therapist_batch(uuid, uuid[], integer) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_checkins_for_therapist_batch(uuid, uuid[], integer) FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.get_client_risk_flags_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[]
)
RETURNS TABLE(client_id uuid, id uuid, reason text, resolved boolean, created_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  SELECT 'risk_flags', 'THERAPIST_VIEW', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_view', 'client_id', tc.client_user_id,
      'data_type', 'risk_flags', 'timestamp', now())
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status = 'active';

  RETURN QUERY
  SELECT rf.user_id, rf.id, rf.reason, rf.resolved, rf.created_at
  FROM risk_flags rf
  WHERE rf.user_id IN (
    SELECT tc.client_user_id FROM therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.client_user_id = ANY(p_client_ids)
      AND tc.status = 'active'
  )
  ORDER BY rf.user_id, rf.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_risk_flags_for_therapist_batch(uuid, uuid[]) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_risk_flags_for_therapist_batch(uuid, uuid[]) FROM PUBLIC, anon;