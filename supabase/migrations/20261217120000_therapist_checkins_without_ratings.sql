-- Client check-ins reach therapists without mood, stress, sleep or energy
-- ratings (the therapist works from the client's words and feeling words).

CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[],
  p_limit integer DEFAULT 30
)
RETURNS TABLE(
  client_id uuid,
  id uuid,
  mood_int integer,
  stress_int integer,
  sleep_quality_int integer,
  energy_level_int integer,
  feeling_tags text[],
  reflection_text text,
  created_at timestamptz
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
  SELECT
    'check_ins', 'THERAPIST_VIEW', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_view', 'client_id', tc.client_user_id, 'timestamp', now())
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status = 'active';

  RETURN QUERY
  -- Therapists never see mood/stress/sleep/energy ratings: the columns stay
  -- in the return shape for compatibility but are always NULL.
  SELECT ranked.user_id, ranked.id, NULL::integer, NULL::integer, NULL::integer,
         NULL::integer, ranked.feeling_tags, ranked.reflection_text, ranked.created_at
  FROM (
    SELECT
      ci.user_id, ci.id,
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

CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist(p_therapist_id uuid, p_client_id uuid, p_limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, mood_int integer, stress_int integer, sleep_quality_int integer, energy_level_int integer, feeling_tags text[], reflection_text text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
    IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
        RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM therapist_clients
        WHERE therapist_user_id = p_therapist_id
        AND client_user_id = p_client_id
        AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
    END IF;

    INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
        'check_ins', 'THERAPIST_VIEW', p_client_id, p_therapist_id,
        jsonb_build_object('access_type','therapist_client_view','client_id',p_client_id,'timestamp',now())
    );

    RETURN QUERY
    SELECT ci.id, NULL::integer, NULL::integer, NULL::integer, NULL::integer,
           ci.feeling_tags, ci.reflection_text, ci.created_at
    FROM check_ins ci
    WHERE ci.user_id = p_client_id
      AND ci.is_shared_with_therapist = true
    ORDER BY ci.created_at DESC
    LIMIT LEAST(p_limit, 100);
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_client_checkins_since_last_session(p_therapist_id uuid, p_client_id uuid)
 RETURNS TABLE(id uuid, mood_int integer, stress_int integer, sleep_quality_int integer, energy_level_int integer, feeling_tags text[], reflection_text text, created_at timestamp with time zone, window_start timestamp with time zone, has_prior_session boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_tc_id uuid;
  v_window_start timestamp with time zone;
  v_connected_at timestamp with time zone;
  v_has_prior boolean := false;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT tc.id, tc.connected_at INTO v_tc_id, v_connected_at
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = p_client_id
    AND tc.status = 'active'
  LIMIT 1;

  IF v_tc_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  SELECT vs.scheduled_for INTO v_window_start
  FROM therapist_client_video_sessions vs
  WHERE vs.therapist_client_id = v_tc_id
    AND vs.status = 'completed'
    AND vs.scheduled_for < now()
  ORDER BY vs.scheduled_for DESC
  LIMIT 1;

  IF v_window_start IS NOT NULL THEN
    v_has_prior := true;
  ELSE
    v_window_start := COALESCE(v_connected_at, '1970-01-01'::timestamptz);
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'check_ins', 'THERAPIST_VIEW_SESSION_WINDOW', p_client_id, p_therapist_id,
    jsonb_build_object('access_type','pre_session_digest','client_id',p_client_id,'window_start',v_window_start,'has_prior_session',v_has_prior,'timestamp',now())
  );

  RETURN QUERY
  SELECT ci.id, NULL::integer, NULL::integer, NULL::integer, NULL::integer,
         ci.feeling_tags, ci.reflection_text, ci.created_at,
         v_window_start, v_has_prior
  FROM check_ins ci
  WHERE ci.user_id = p_client_id
    AND ci.created_at >= v_window_start
    AND ci.is_shared_with_therapist = true
  ORDER BY ci.created_at DESC
  LIMIT 200;
END;
$function$;
