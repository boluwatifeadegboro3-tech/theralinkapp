-- Per-person signup drop-off tracker for the founder view: for every signed-up
-- user, how far they got from account creation through activation, split by
-- role. Mirrors founder_dashboard_data()'s therapist/client role split
-- (p.intent_role = 'therapist' OR a therapist_applications row) so the two
-- views never disagree about who counts as a therapist vs a client.
CREATE OR REPLACE FUNCTION public.founder_signup_journeys()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_now timestamptz := now();
  v_30d_ago timestamptz := v_now - interval '30 days';
  v_result jsonb;
  v_signup_started int;
  v_signup_completed int;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Pre-signup drop-off is necessarily anonymous (no account exists yet to
  -- name), so this is a count, not a per-person list — distinct anonymous_id
  -- so a retried form submit does not inflate it.
  SELECT COUNT(DISTINCT COALESCE(anonymous_id, user_id::text))
    INTO v_signup_started
    FROM analytics_events
    WHERE event_name = 'signup_started' AND created_at >= v_30d_ago;

  SELECT COUNT(DISTINCT COALESCE(anonymous_id, user_id::text))
    INTO v_signup_completed
    FROM analytics_events
    WHERE event_name = 'signup_completed' AND created_at >= v_30d_ago;

  WITH
  therapist_ids AS (
    SELECT p.id FROM profiles p
    WHERE p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id)
  ),
  client_ids AS (
    SELECT p.id FROM profiles p
    WHERE NOT (p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id))
  ),
  t_rows AS (
    SELECT
      p.id AS user_id,
      COALESCE((SELECT ta.full_name FROM therapist_applications ta WHERE ta.user_id = p.id ORDER BY ta.submitted_at DESC LIMIT 1), p.nickname, split_part(p.email, '@', 1)) AS name,
      p.email,
      p.created_at AS signed_up_at,
      p.last_active_at,
      true AS step_1_signed_up,
      (p.last_active_at IS NOT NULL) AS step_2_reached_dashboard,
      (EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id AND ta.status = 'approved')
        OR (p.therapist_bio IS NOT NULL AND length(trim(p.therapist_bio)) > 0)) AS step_3_profile_complete,
      (EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id = p.id)
        OR EXISTS (SELECT 1 FROM therapist_invite_tokens tit WHERE tit.therapist_user_id = p.id)) AS step_4_invited_client,
      EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id = p.id AND tc.client_user_id IS NOT NULL AND tc.status = 'active') AS step_5_client_accepted,
      EXISTS (SELECT 1 FROM pre_session_digests d WHERE d.therapist_user_id = p.id) AS step_6_first_digest
    FROM profiles p
    WHERE p.id IN (SELECT id FROM therapist_ids)
  ),
  t_final AS (
    SELECT tr.*,
      CASE
        WHEN step_6_first_digest THEN 6
        WHEN step_5_client_accepted THEN 5
        WHEN step_4_invited_client THEN 4
        WHEN step_3_profile_complete THEN 3
        WHEN step_2_reached_dashboard THEN 2
        ELSE 1
      END AS furthest_step
    FROM t_rows tr
  ),
  c_rows AS (
    SELECT
      p.id AS user_id,
      COALESCE(p.nickname, split_part(p.email, '@', 1)) AS name,
      p.email,
      p.created_at AS signed_up_at,
      p.last_active_at,
      true AS step_1_signed_up,
      (p.last_active_at IS NOT NULL) AS step_2_reached_dashboard,
      (COALESCE(array_length(p.public_focus_areas, 1), 0) > 0) AS step_3_focus_areas_set,
      (EXISTS (SELECT 1 FROM check_ins ci WHERE ci.user_id = p.id) OR EXISTS (SELECT 1 FROM captured_moments cm WHERE cm.user_id = p.id)) AS step_4_first_checkin_or_moment,
      EXISTS (
        SELECT 1 FROM (
          SELECT user_id, created_at AS activity_at FROM check_ins WHERE user_id = p.id
          UNION ALL SELECT user_id, created_at FROM captured_moments WHERE user_id = p.id
          UNION ALL SELECT user_id, created_at FROM user_tool_entries WHERE user_id = p.id
          UNION ALL SELECT user_id, updated_at FROM chat_conversations WHERE user_id = p.id
          UNION ALL SELECT user_id, started_at FROM spiral_sessions WHERE user_id = p.id
        ) a WHERE a.activity_at > p.created_at + interval '6 days'
      ) AS step_5_returned_day7,
      ((SELECT COUNT(*) FROM check_ins ci WHERE ci.user_id = p.id) >= 3) AS step_6_three_plus_checkins
    FROM profiles p
    WHERE p.id IN (SELECT id FROM client_ids)
  ),
  c_final AS (
    SELECT cr.*,
      CASE
        WHEN step_6_three_plus_checkins THEN 6
        WHEN step_5_returned_day7 THEN 5
        WHEN step_4_first_checkin_or_moment THEN 4
        WHEN step_3_focus_areas_set THEN 3
        WHEN step_2_reached_dashboard THEN 2
        ELSE 1
      END AS furthest_step
    FROM c_rows cr
  )
  SELECT jsonb_build_object(
    'generated_at', v_now,
    'pre_signup', jsonb_build_object(
      'window_days', 30,
      'signup_started', v_signup_started,
      'signup_completed', v_signup_completed,
      'dropped_off', GREATEST(v_signup_started - v_signup_completed, 0)
    ),
    'therapist_steps', jsonb_build_array(
      'Signed up', 'Reached the dashboard', 'Completed profile', 'Invited a client', 'Client accepted', 'Sent first digest'
    ),
    'client_steps', jsonb_build_array(
      'Signed up', 'Reached the dashboard', 'Set focus areas', 'First check-in or Moment', 'Returned on day 7', '3+ check-ins'
    ),
    'therapists', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'user_id', user_id, 'name', name, 'email', email, 'signed_up_at', signed_up_at, 'last_active_at', last_active_at,
        'furthest_step', furthest_step,
        'steps', jsonb_build_array(step_1_signed_up, step_2_reached_dashboard, step_3_profile_complete, step_4_invited_client, step_5_client_accepted, step_6_first_digest)
      ) ORDER BY furthest_step ASC, signed_up_at DESC) FROM t_final), '[]'::jsonb),
    'clients', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'user_id', user_id, 'name', name, 'email', email, 'signed_up_at', signed_up_at, 'last_active_at', last_active_at,
        'furthest_step', furthest_step,
        'steps', jsonb_build_array(step_1_signed_up, step_2_reached_dashboard, step_3_focus_areas_set, step_4_first_checkin_or_moment, step_5_returned_day7, step_6_three_plus_checkins)
      ) ORDER BY furthest_step ASC, signed_up_at DESC) FROM c_final), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$function$;
