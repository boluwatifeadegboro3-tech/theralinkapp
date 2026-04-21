-- 1. Add sleep + energy columns (nullable, 1-5)
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS sleep_quality_int integer,
  ADD COLUMN IF NOT EXISTS energy_level_int integer;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'check_ins_sleep_quality_range') THEN
    ALTER TABLE public.check_ins ADD CONSTRAINT check_ins_sleep_quality_range CHECK (sleep_quality_int IS NULL OR (sleep_quality_int BETWEEN 1 AND 5));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'check_ins_energy_level_range') THEN
    ALTER TABLE public.check_ins ADD CONSTRAINT check_ins_energy_level_range CHECK (energy_level_int IS NULL OR (energy_level_int BETWEEN 1 AND 5));
  END IF;
END $$;

-- 2. Drop and recreate existing RPC with new return shape
DROP FUNCTION IF EXISTS public.get_client_checkins_for_therapist(uuid, uuid, integer);

CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist(p_therapist_id uuid, p_client_id uuid, p_limit integer DEFAULT 30)
RETURNS TABLE(
  id uuid,
  mood_int integer,
  stress_int integer,
  sleep_quality_int integer,
  energy_level_int integer,
  feeling_tags text[],
  reflection_text text,
  created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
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
        jsonb_build_object(
            'access_type', 'therapist_client_view',
            'client_id', p_client_id,
            'data_type', 'mood_stress_checkins',
            'limit_requested', p_limit,
            'timestamp', now()
        )
    );

    RETURN QUERY
    SELECT ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
           ci.feeling_tags, ci.reflection_text, ci.created_at
    FROM check_ins ci
    WHERE ci.user_id = p_client_id
    ORDER BY ci.created_at DESC
    LIMIT LEAST(p_limit, 100);
END;
$function$;

-- 3. New RPC: check-ins since last completed session
CREATE OR REPLACE FUNCTION public.get_client_checkins_since_last_session(
  p_therapist_id uuid,
  p_client_id uuid
)
RETURNS TABLE(
  id uuid,
  mood_int integer,
  stress_int integer,
  sleep_quality_int integer,
  energy_level_int integer,
  feeling_tags text[],
  reflection_text text,
  created_at timestamp with time zone,
  window_start timestamp with time zone,
  has_prior_session boolean
)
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
    jsonb_build_object(
      'access_type', 'pre_session_digest',
      'client_id', p_client_id,
      'window_start', v_window_start,
      'has_prior_session', v_has_prior,
      'timestamp', now()
    )
  );

  RETURN QUERY
  SELECT ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
         ci.feeling_tags, ci.reflection_text, ci.created_at,
         v_window_start, v_has_prior
  FROM check_ins ci
  WHERE ci.user_id = p_client_id
    AND ci.created_at >= v_window_start
  ORDER BY ci.created_at DESC
  LIMIT 200;
END;
$function$;