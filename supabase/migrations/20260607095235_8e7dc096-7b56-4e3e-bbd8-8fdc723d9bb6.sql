
-- ============================================================================
-- A) user_achievements: server-validated grants only
-- ============================================================================

DROP POLICY IF EXISTS "Users can insert own achievements" ON public.user_achievements;
REVOKE INSERT ON public.user_achievements FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.grant_achievement(_achievement_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_req_type text;
  v_req_value int;
  v_actual int := 0;
  v_today date := (now() AT TIME ZONE 'UTC')::date;
  v_qualifies boolean := false;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Idempotent: skip if already unlocked
  IF EXISTS (SELECT 1 FROM user_achievements WHERE user_id = v_user AND achievement_id = _achievement_id) THEN
    RETURN false;
  END IF;

  SELECT requirement_type, requirement_value
    INTO v_req_type, v_req_value
  FROM achievements
  WHERE id = _achievement_id;

  IF v_req_type IS NULL THEN
    RAISE EXCEPTION 'Unknown achievement';
  END IF;

  CASE v_req_type
    WHEN 'checkin_count' THEN
      SELECT COUNT(*) INTO v_actual FROM check_ins WHERE user_id = v_user;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'checkin_streak' THEN
      WITH days AS (
        SELECT DISTINCT (created_at AT TIME ZONE 'UTC')::date AS d
        FROM check_ins WHERE user_id = v_user
      ),
      ordered AS (
        SELECT d, d - (ROW_NUMBER() OVER (ORDER BY d))::int AS grp FROM days
      ),
      runs AS (
        SELECT COUNT(*) AS run_len, MAX(d) AS last_d FROM ordered GROUP BY grp
      )
      SELECT COALESCE(MAX(run_len), 0) INTO v_actual
      FROM runs WHERE last_d >= v_today - 1;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'module_count' THEN
      SELECT COUNT(DISTINCT module_id) INTO v_actual FROM module_completions WHERE user_id = v_user;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'track_complete' THEN
      WITH per_track AS (
        SELECT m.track_id,
               COUNT(*) AS total,
               COUNT(mc.id) AS done
        FROM modules m
        LEFT JOIN module_completions mc
          ON mc.module_id = m.id AND mc.user_id = v_user
        GROUP BY m.track_id
      )
      SELECT COUNT(*) INTO v_actual FROM per_track WHERE total > 0 AND done >= total;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'circle_join' THEN
      SELECT COUNT(*) INTO v_actual FROM circle_members
       WHERE user_id = v_user AND status IN ('active','observer');
      v_qualifies := v_actual >= v_req_value;

    WHEN 'skill_count' THEN
      SELECT COUNT(DISTINCT skill_id) INTO v_actual FROM skill_practice_log WHERE user_id = v_user;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'skill_practice' THEN
      SELECT COUNT(*) INTO v_actual FROM skill_practice_log WHERE user_id = v_user;
      v_qualifies := v_actual >= v_req_value;

    WHEN 'morning_checkin' THEN
      v_qualifies := EXISTS (
        SELECT 1 FROM check_ins
        WHERE user_id = v_user
          AND (created_at AT TIME ZONE 'UTC')::date = v_today
          AND EXTRACT(HOUR FROM (created_at AT TIME ZONE 'UTC')) BETWEEN 4 AND 11
      );

    WHEN 'evening_checkin' THEN
      v_qualifies := EXISTS (
        SELECT 1 FROM check_ins
        WHERE user_id = v_user
          AND (created_at AT TIME ZONE 'UTC')::date = v_today
          AND (EXTRACT(HOUR FROM (created_at AT TIME ZONE 'UTC')) >= 18
               OR EXTRACT(HOUR FROM (created_at AT TIME ZONE 'UTC')) < 4)
      );

    ELSE
      v_qualifies := false;
  END CASE;

  IF NOT v_qualifies THEN
    RETURN false;
  END IF;

  INSERT INTO user_achievements (user_id, achievement_id)
  VALUES (v_user, _achievement_id)
  ON CONFLICT (user_id, achievement_id) DO NOTHING;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.grant_achievement(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.grant_achievement(uuid) TO authenticated;

-- ============================================================================
-- B) therapist_clients: clients can only change status/connected_at
-- ============================================================================

CREATE OR REPLACE FUNCTION public.enforce_therapist_clients_client_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only enforce when the row's client is the caller AND the caller is NOT the therapist
  IF auth.uid() = OLD.client_user_id AND auth.uid() <> OLD.therapist_user_id THEN
    IF NEW.therapist_user_id  IS DISTINCT FROM OLD.therapist_user_id
       OR NEW.client_user_id   IS DISTINCT FROM OLD.client_user_id
       OR NEW.messaging_disabled IS DISTINCT FROM OLD.messaging_disabled
       OR NEW.is_demo          IS DISTINCT FROM OLD.is_demo
       OR NEW.settings         IS DISTINCT FROM OLD.settings
       OR NEW.external_client_id IS DISTINCT FROM OLD.external_client_id
       OR NEW.invited_at       IS DISTINCT FROM OLD.invited_at
       OR NEW.created_at       IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Clients can only update connection status'
        USING ERRCODE = '42501';
    END IF;

    -- Restrict allowed status transitions
    IF NEW.status NOT IN ('active','ended') THEN
      RAISE EXCEPTION 'Invalid status transition for client'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_therapist_clients_client_update ON public.therapist_clients;
CREATE TRIGGER trg_enforce_therapist_clients_client_update
  BEFORE UPDATE ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.enforce_therapist_clients_client_update();

-- Tighten the client UPDATE policy with WITH CHECK mirror
DROP POLICY IF EXISTS "Clients can update own connection status" ON public.therapist_clients;
CREATE POLICY "Clients can update own connection status"
  ON public.therapist_clients
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = client_user_id)
  WITH CHECK (auth.uid() = client_user_id);
