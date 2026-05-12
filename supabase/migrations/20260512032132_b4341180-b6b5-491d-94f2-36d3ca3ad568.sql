
-- 1. Per-entry sharing on check_ins
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS is_shared_with_therapist boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_check_ins_shared ON public.check_ins(user_id, is_shared_with_therapist) WHERE is_shared_with_therapist = true;

-- Update therapist-facing RPC to respect sharing flag
CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist(p_therapist_id uuid, p_client_id uuid, p_limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, mood_int integer, stress_int integer, sleep_quality_int integer, energy_level_int integer, feeling_tags text[], reflection_text text, created_at timestamp with time zone)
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

-- 2. Soft delete on profiles + retention_log
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS soft_deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS public.retention_log (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid,
  action text NOT NULL,
  details jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.retention_log ENABLE ROW LEVEL SECURITY;
-- No public policies. Service role bypasses RLS; admins can read via has_role check.
CREATE POLICY "Admins can view retention log" ON public.retention_log
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 3. Known devices
CREATE TABLE IF NOT EXISTS public.known_devices (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  device_hash text NOT NULL,
  user_agent text,
  ip_prefix text,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, device_hash)
);
ALTER TABLE public.known_devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own devices" ON public.known_devices
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own devices" ON public.known_devices
  FOR DELETE USING (auth.uid() = user_id);
-- Inserts happen via SECURITY DEFINER edge function only.

-- 4. Rate limit table (service-role only)
CREATE TABLE IF NOT EXISTS public.rate_limit (
  key text NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);
ALTER TABLE public.rate_limit ENABLE ROW LEVEL SECURITY;
-- No policies = no client access; only service role can read/write.

CREATE INDEX IF NOT EXISTS idx_rate_limit_window ON public.rate_limit(window_start);
