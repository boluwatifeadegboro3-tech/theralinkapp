DROP FUNCTION IF EXISTS public.founder_dashboard_data();

CREATE OR REPLACE FUNCTION public.founder_dashboard_data()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
  v_result jsonb;
  v_week_start timestamptz := now() - interval '7 days';
  v_prev_week_start timestamptz := now() - interval '14 days';
  v_cold_cutoff timestamptz := now() - interval '14 days';
  v_t_signups_this int; v_t_signups_prev int;
  v_c_signups_this int; v_c_signups_prev int;
  v_t_active_this int;  v_t_active_prev int;
  v_ci_this int;        v_ci_prev int;
BEGIN
  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();
  IF v_email IS NULL OR lower(v_email) <> 'boluwatifeadegboro3@gmail.com' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT COUNT(*) INTO v_t_signups_this
    FROM profiles p WHERE p.intent_role = 'therapist' AND p.created_at >= v_week_start;
  SELECT COUNT(*) INTO v_t_signups_prev
    FROM profiles p WHERE p.intent_role = 'therapist'
      AND p.created_at >= v_prev_week_start AND p.created_at < v_week_start;

  SELECT COUNT(*) INTO v_c_signups_this
    FROM profiles p WHERE (p.intent_role IS DISTINCT FROM 'therapist') AND p.created_at >= v_week_start;
  SELECT COUNT(*) INTO v_c_signups_prev
    FROM profiles p WHERE (p.intent_role IS DISTINCT FROM 'therapist')
      AND p.created_at >= v_prev_week_start AND p.created_at < v_week_start;

  SELECT COUNT(*) INTO v_t_active_this
    FROM profiles p WHERE p.intent_role = 'therapist' AND p.last_active_at >= v_week_start;
  SELECT COUNT(*) INTO v_t_active_prev
    FROM profiles p WHERE p.intent_role = 'therapist'
      AND p.last_active_at >= v_prev_week_start AND p.last_active_at < v_week_start;

  SELECT COUNT(*) INTO v_ci_this FROM check_ins WHERE created_at >= v_week_start;
  SELECT COUNT(*) INTO v_ci_prev FROM check_ins
    WHERE created_at >= v_prev_week_start AND created_at < v_week_start;

  WITH therapist_ids AS (
    SELECT DISTINCT p.id FROM profiles p
    WHERE p.intent_role = 'therapist'
       OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id)
  ),
  therapist_rows AS (
    SELECT
      p.id AS user_id,
      COALESCE(
        (SELECT ta.full_name FROM therapist_applications ta
          WHERE ta.user_id = p.id ORDER BY ta.submitted_at DESC LIMIT 1),
        p.nickname, split_part(p.email, '@', 1)
      ) AS name,
      p.email, p.created_at AS signed_up,
      EXISTS (SELECT 1 FROM therapist_applications ta
        WHERE ta.user_id = p.id AND ta.status = 'approved') AS onboarding_complete,
      (SELECT COUNT(*)::int FROM (
        SELECT client_user_id FROM therapist_clients tc WHERE tc.therapist_user_id = p.id
        UNION
        SELECT used_by FROM therapist_invite_tokens tit WHERE tit.therapist_user_id = p.id
      ) s WHERE s.client_user_id IS NOT NULL OR s.used_by IS NOT NULL) AS clients_invited,
      p.last_active_at
    FROM profiles p WHERE p.id IN (SELECT id FROM therapist_ids)
  ),
  therapist_status AS (
    SELECT tr.*,
      CASE
        WHEN tr.last_active_at IS NOT NULL AND tr.last_active_at >= v_week_start THEN 'active'
        WHEN tr.last_active_at IS NULL OR tr.last_active_at < v_cold_cutoff THEN 'cold'
        ELSE 'stuck'
      END AS status
    FROM therapist_rows tr
  ),
  client_rows AS (
    SELECT
      p.id AS user_id,
      COALESCE(p.nickname, split_part(p.email, '@', 1)) AS name,
      p.email,
      (SELECT COALESCE(
          (SELECT ta.full_name FROM therapist_applications ta
            WHERE ta.user_id = tc.therapist_user_id ORDER BY ta.submitted_at DESC LIMIT 1),
          tp.nickname)
        FROM therapist_clients tc
        LEFT JOIN profiles tp ON tp.id = tc.therapist_user_id
        WHERE tc.client_user_id = p.id
        ORDER BY tc.connected_at DESC NULLS LAST LIMIT 1) AS therapist_name,
      p.onboarding_completed AS onboarding_complete,
      (SELECT COUNT(*)::int FROM check_ins ci WHERE ci.user_id = p.id) AS checkins_total,
      (SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id = p.id) AS last_checkin_at,
      true AS invite_accepted
    FROM profiles p
    WHERE EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.client_user_id = p.id)
    UNION ALL
    SELECT NULL::uuid, 'Invite pending', NULL::text,
      COALESCE(
        (SELECT ta.full_name FROM therapist_applications ta
          WHERE ta.user_id = tit.therapist_user_id ORDER BY ta.submitted_at DESC LIMIT 1),
        (SELECT nickname FROM profiles WHERE id = tit.therapist_user_id)) AS therapist_name,
      NULL::boolean, 0, NULL::timestamptz, false
    FROM therapist_invite_tokens tit
    WHERE tit.used_by IS NULL AND (tit.expires_at IS NULL OR tit.expires_at > now())
  ),
  client_status AS (
    SELECT cr.*,
      CASE
        WHEN cr.invite_accepted = false THEN 'cold'
        WHEN cr.last_checkin_at IS NOT NULL AND cr.last_checkin_at >= v_week_start THEN 'active'
        ELSE 'stuck'
      END AS status
    FROM client_rows cr
  )
  SELECT jsonb_build_object(
    'generated_at', now(),
    'headline', jsonb_build_object(
      'total_signed_up', (SELECT COUNT(*) FROM therapist_status),
      'active_this_week', (SELECT COUNT(*) FROM therapist_status WHERE status = 'active')
    ),
    'growth', jsonb_build_object(
      'therapist_signups', jsonb_build_object(
        'this_week', v_t_signups_this, 'prev_week', v_t_signups_prev,
        'delta', v_t_signups_this - v_t_signups_prev,
        'pct_change', CASE WHEN v_t_signups_prev = 0 THEN NULL
          ELSE round(((v_t_signups_this - v_t_signups_prev)::numeric / v_t_signups_prev) * 100, 1) END
      ),
      'client_signups', jsonb_build_object(
        'this_week', v_c_signups_this, 'prev_week', v_c_signups_prev,
        'delta', v_c_signups_this - v_c_signups_prev,
        'pct_change', CASE WHEN v_c_signups_prev = 0 THEN NULL
          ELSE round(((v_c_signups_this - v_c_signups_prev)::numeric / v_c_signups_prev) * 100, 1) END
      ),
      'therapist_active', jsonb_build_object(
        'this_week', v_t_active_this, 'prev_week', v_t_active_prev,
        'delta', v_t_active_this - v_t_active_prev,
        'pct_change', CASE WHEN v_t_active_prev = 0 THEN NULL
          ELSE round(((v_t_active_this - v_t_active_prev)::numeric / v_t_active_prev) * 100, 1) END
      ),
      'checkins', jsonb_build_object(
        'this_week', v_ci_this, 'prev_week', v_ci_prev,
        'delta', v_ci_this - v_ci_prev,
        'pct_change', CASE WHEN v_ci_prev = 0 THEN NULL
          ELSE round(((v_ci_this - v_ci_prev)::numeric / v_ci_prev) * 100, 1) END
      )
    ),
    'therapists_summary', jsonb_build_object(
      'signed_up', (SELECT COUNT(*) FROM therapist_status),
      'completed_onboarding', (SELECT COUNT(*) FROM therapist_status WHERE onboarding_complete),
      'stuck_mid_flow', (SELECT COUNT(*) FROM therapist_status WHERE NOT onboarding_complete),
      'invited_a_client', (SELECT COUNT(*) FROM therapist_status WHERE clients_invited > 0),
      'active_this_week', (SELECT COUNT(*) FROM therapist_status WHERE status = 'active')
    ),
    'clients_summary', jsonb_build_object(
      'invited', (SELECT COUNT(*) FROM client_status),
      'invited_by_therapists', (SELECT COUNT(DISTINCT therapist_user_id) FROM therapist_clients),
      'completed_onboarding', (SELECT COUNT(*) FROM client_status WHERE onboarding_complete IS TRUE),
      'invites_unaccepted', (SELECT COUNT(*) FROM client_status WHERE invite_accepted = false),
      'checkins_this_week', v_ci_this,
      'clients_checking_in_this_week', (SELECT COUNT(DISTINCT user_id) FROM check_ins WHERE created_at >= v_week_start),
      'digests_viewed_this_week', (SELECT COUNT(*) FROM audit_logs
        WHERE operation = 'THERAPIST_VIEW_SESSION_WINDOW' AND accessed_at >= v_week_start)
    ),
    'funnel', jsonb_build_array(
      jsonb_build_object('step', 'Signed up', 'count', (SELECT COUNT(*) FROM therapist_status)),
      jsonb_build_object('step', 'Completed onboarding', 'count', (SELECT COUNT(*) FROM therapist_status WHERE onboarding_complete)),
      jsonb_build_object('step', 'Invited a client', 'count', (SELECT COUNT(*) FROM therapist_status WHERE clients_invited > 0)),
      jsonb_build_object('step', 'Client accepted invite', 'count', (SELECT COUNT(DISTINCT therapist_user_id) FROM therapist_clients WHERE client_user_id IS NOT NULL)),
      jsonb_build_object('step', 'Client did a check-in', 'count',
        (SELECT COUNT(DISTINCT tc.therapist_user_id) FROM therapist_clients tc JOIN check_ins ci ON ci.user_id = tc.client_user_id)),
      jsonb_build_object('step', 'Therapist viewed digest', 'count',
        (SELECT COUNT(DISTINCT user_id) FROM audit_logs WHERE operation = 'THERAPIST_VIEW_SESSION_WINDOW'))
    ),
    'therapists', COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.last_active_at DESC NULLS LAST) FROM therapist_status t), '[]'::jsonb),
    'clients', COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.last_checkin_at DESC NULLS LAST) FROM client_status c), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.founder_dashboard_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.founder_dashboard_data() TO authenticated;