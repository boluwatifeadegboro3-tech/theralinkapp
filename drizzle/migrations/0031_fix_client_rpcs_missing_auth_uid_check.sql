-- SECURITY FIX (RLS/permissions re-audit, #202): see repo migration 20261105100000.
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
    SELECT ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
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
  SELECT ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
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

CREATE OR REPLACE FUNCTION public.get_client_assessments_for_therapist(
    p_therapist_id uuid,
    p_client_id uuid
)
RETURNS TABLE (
    id uuid,
    assessment_type text,
    total_score integer,
    severity text,
    created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
        'clinical_assessments',
        'THERAPIST_VIEW',
        p_client_id,
        p_therapist_id,
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'timestamp', now()
        )
    );

    RETURN QUERY
    SELECT
        ca.id,
        ca.assessment_type,
        ca.total_score,
        ca.severity,
        ca.created_at
    FROM clinical_assessments ca
    WHERE ca.user_id = p_client_id
    ORDER BY ca.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_client_risk_flags_for_therapist(
    p_therapist_id uuid,
    p_client_id uuid
)
RETURNS TABLE (
    id uuid,
    reason text,
    resolved boolean,
    created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
        'risk_flags',
        'THERAPIST_VIEW',
        p_client_id,
        p_therapist_id,
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'data_type', 'risk_flags',
            'timestamp', now()
        )
    );

    RETURN QUERY
    SELECT
        rf.id,
        rf.reason,
        rf.resolved,
        rf.created_at
    FROM risk_flags rf
    WHERE rf.user_id = p_client_id
    ORDER BY rf.created_at DESC;
END;
$$;
