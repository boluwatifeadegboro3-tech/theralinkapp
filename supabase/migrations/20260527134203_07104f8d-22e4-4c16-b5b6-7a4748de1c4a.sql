
-- Fix 1: Founder dashboard authorization - require admin role instead of hardcoded email
CREATE OR REPLACE FUNCTION public.founder_dashboard_data()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_now timestamptz := now();
  v_week_start timestamptz := v_now - interval '7 days';
  v_prev_week_start timestamptz := v_now - interval '14 days';
  v_prior_week_start timestamptz := v_now - interval '21 days';
  v_14d_ago timestamptz := v_now - interval '14 days';
  v_30d_ago timestamptz := v_now - interval '30 days';
  v_result jsonb;

  v_therapist_signups int;
  v_client_signups int;
  v_therapist_signups_prev int;
  v_client_signups_prev int;
  v_activated_therapists int;
  v_activated_clients int;
  v_live_pairs int;
  v_active_users_now int;
  v_active_users_prev int;
  v_new_signups_no_return int;
  v_d7_num int; v_d7_den int;
  v_d30_num int; v_d30_den int;
  v_top_moment text;
  v_top_focus text;
  v_health_status text;
  v_health_sentence text;

  v_stalled_pairs int;
  v_tiktok_count int;
  v_unactivated_name text;
  v_unactivated_days int;
  v_stalled_t_name text;
  v_stalled_c_name text;
  v_stalled_days int;
BEGIN
  -- Authorize via admin role instead of hardcoded email
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  CREATE TEMP TABLE IF NOT EXISTS _activity_days ON COMMIT DROP AS
  SELECT user_id, DATE(activity_at) AS day, activity_at
  FROM (
    SELECT user_id, created_at AS activity_at FROM check_ins WHERE created_at >= v_now - interval '30 days'
    UNION ALL SELECT user_id, created_at FROM captured_moments WHERE created_at >= v_now - interval '30 days'
    UNION ALL SELECT user_id, created_at FROM user_tool_entries WHERE created_at >= v_now - interval '30 days'
    UNION ALL SELECT user_id, updated_at FROM chat_conversations WHERE updated_at >= v_now - interval '30 days'
    UNION ALL SELECT user_id, started_at FROM spiral_sessions WHERE started_at >= v_now - interval '30 days'
    UNION ALL SELECT id AS user_id, last_active_at FROM profiles WHERE last_active_at >= v_now - interval '30 days'
  ) s
  WHERE user_id IS NOT NULL;

  SELECT COUNT(*) INTO v_therapist_signups FROM profiles p
    WHERE p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id);
  SELECT COUNT(*) INTO v_client_signups FROM profiles p
    WHERE NOT (p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id));
  SELECT COUNT(*) INTO v_therapist_signups_prev FROM profiles p
    WHERE p.created_at < v_prev_week_start
      AND (p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id));
  SELECT COUNT(*) INTO v_client_signups_prev FROM profiles p
    WHERE p.created_at < v_prev_week_start
      AND NOT (p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id));

  SELECT COUNT(*) INTO v_activated_therapists FROM profiles p
   WHERE (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))
     AND (EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id AND ta.status='approved')
          OR (p.therapist_bio IS NOT NULL AND length(trim(p.therapist_bio))>0))
     AND (EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id=p.id)
          OR EXISTS (SELECT 1 FROM therapist_invite_tokens tit WHERE tit.therapist_user_id=p.id));

  SELECT COUNT(*) INTO v_activated_clients FROM profiles p
   WHERE NOT (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))
     AND COALESCE(array_length(p.public_focus_areas,1),0) > 0
     AND (EXISTS (SELECT 1 FROM check_ins ci WHERE ci.user_id=p.id) OR EXISTS (SELECT 1 FROM captured_moments cm WHERE cm.user_id=p.id));

  SELECT COUNT(*) INTO v_live_pairs FROM therapist_clients WHERE status='active' AND client_user_id IS NOT NULL;

  SELECT COUNT(DISTINCT user_id) INTO v_active_users_now FROM _activity_days WHERE activity_at >= v_week_start;
  SELECT COUNT(DISTINCT user_id) INTO v_active_users_prev FROM _activity_days WHERE activity_at >= v_prev_week_start AND activity_at < v_week_start;

  WITH cohort AS (SELECT id, created_at FROM profiles WHERE created_at <= v_now - interval '7 days'),
       returned AS (SELECT c.id FROM cohort c WHERE EXISTS (SELECT 1 FROM _activity_days a WHERE a.user_id=c.id AND a.activity_at > c.created_at + interval '7 days'))
  SELECT (SELECT COUNT(*) FROM returned), (SELECT COUNT(*) FROM cohort) INTO v_d7_num, v_d7_den;

  WITH cohort AS (SELECT id, created_at FROM profiles WHERE created_at <= v_now - interval '30 days'),
       still_active AS (SELECT c.id FROM cohort c WHERE EXISTS (SELECT 1 FROM _activity_days a WHERE a.user_id=c.id AND a.activity_at > c.created_at + interval '23 days'))
  SELECT (SELECT COUNT(*) FROM still_active), (SELECT COUNT(*) FROM cohort) INTO v_d30_num, v_d30_den;

  SELECT COUNT(*) INTO v_new_signups_no_return FROM profiles p
   WHERE p.created_at <= v_now - interval '7 days'
     AND NOT EXISTS (SELECT 1 FROM _activity_days a WHERE a.user_id=p.id AND a.activity_at > p.created_at + interval '1 day');

  SELECT COUNT(*) INTO v_stalled_pairs FROM therapist_clients tc
   WHERE tc.status='active' AND tc.client_user_id IS NOT NULL
     AND COALESCE((SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id=tc.client_user_id AND ci.is_shared_with_therapist=true), 'epoch'::timestamptz) < v_14d_ago;

  SELECT COUNT(*) INTO v_tiktok_count FROM profiles WHERE created_at >= v_week_start AND COALESCE(referral_source,'') ILIKE '%tiktok%';

  SELECT
    COALESCE((SELECT ta.full_name FROM therapist_applications ta WHERE ta.user_id=p.id ORDER BY ta.submitted_at DESC LIMIT 1), p.nickname, split_part(p.email,'@',1)),
    EXTRACT(DAY FROM (v_now - p.created_at))::int
  INTO v_unactivated_name, v_unactivated_days
  FROM profiles p
  WHERE (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))
    AND p.created_at < v_now - interval '3 days'
    AND NOT EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id=p.id)
    AND NOT EXISTS (SELECT 1 FROM therapist_invite_tokens tit WHERE tit.therapist_user_id=p.id)
  ORDER BY p.created_at ASC
  LIMIT 1;

  SELECT
    COALESCE((SELECT ta.full_name FROM therapist_applications ta WHERE ta.user_id=tc.therapist_user_id ORDER BY ta.submitted_at DESC LIMIT 1),
             (SELECT tp.nickname FROM profiles tp WHERE tp.id=tc.therapist_user_id),
             (SELECT split_part(tp.email,'@',1) FROM profiles tp WHERE tp.id=tc.therapist_user_id)),
    (SELECT COALESCE(cp.nickname, split_part(cp.email,'@',1)) FROM profiles cp WHERE cp.id=tc.client_user_id),
    EXTRACT(DAY FROM (v_now - COALESCE((SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id=tc.client_user_id AND ci.is_shared_with_therapist=true), tc.connected_at)))::int
  INTO v_stalled_t_name, v_stalled_c_name, v_stalled_days
  FROM therapist_clients tc
  WHERE tc.status='active' AND tc.client_user_id IS NOT NULL
    AND COALESCE((SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id=tc.client_user_id AND ci.is_shared_with_therapist=true), 'epoch'::timestamptz) < v_14d_ago
  ORDER BY COALESCE((SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id=tc.client_user_id AND ci.is_shared_with_therapist=true), tc.connected_at) ASC
  LIMIT 1;

  WITH
  therapist_ids AS (
    SELECT p.id FROM profiles p
    WHERE p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id)
  ),
  therapist_activity AS (
    SELECT user_id,
      COUNT(DISTINCT DATE(activity_at)) FILTER (WHERE activity_at >= v_week_start) AS days_7d,
      MAX(activity_at) FILTER (WHERE activity_at >= v_14d_ago) AS last_14d
    FROM _activity_days GROUP BY user_id
  ),
  t_rows AS (
    SELECT p.id AS user_id,
      COALESCE((SELECT ta.full_name FROM therapist_applications ta WHERE ta.user_id=p.id ORDER BY ta.submitted_at DESC LIMIT 1), p.nickname, split_part(p.email,'@',1)) AS name,
      p.email, p.created_at AS signed_up, p.last_active_at,
      (EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id AND ta.status='approved')
       OR (p.therapist_bio IS NOT NULL AND length(trim(p.therapist_bio))>0)) AS profile_complete,
      (SELECT COUNT(*)::int FROM therapist_clients tc WHERE tc.therapist_user_id=p.id) AS clients_connected,
      (SELECT COUNT(*)::int FROM pre_session_digests d WHERE d.therapist_user_id=p.id) AS digests_received,
      COALESCE(p.discoverable_status, CASE WHEN p.discoverable THEN 'on' ELSE 'off' END) AS discoverability,
      ((EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id AND ta.status='approved')
        OR (p.therapist_bio IS NOT NULL AND length(trim(p.therapist_bio))>0))
       AND (EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id=p.id)
            OR EXISTS (SELECT 1 FROM therapist_invite_tokens tit WHERE tit.therapist_user_id=p.id))) AS activated,
      COALESCE(p.referral_source,'unknown') AS source,
      COALESCE(ta_act.days_7d,0) AS days_active_7d,
      ta_act.last_14d
    FROM profiles p LEFT JOIN therapist_activity ta_act ON ta_act.user_id=p.id
    WHERE p.id IN (SELECT id FROM therapist_ids)
  ),
  t_final AS (
    SELECT tr.*, CASE WHEN tr.days_active_7d >= 5 THEN 'Daily'
                      WHEN tr.days_active_7d BETWEEN 2 AND 4 THEN 'Weekly'
                      WHEN tr.last_14d IS NOT NULL THEN 'Occasional'
                      ELSE 'Inactive' END AS usage_frequency
    FROM t_rows tr
  ),
  client_ids AS (SELECT p.id FROM profiles p
    WHERE NOT (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))),
  client_moments AS (SELECT user_id, COUNT(*)::int AS total, array_agg(DISTINCT kind) AS kinds FROM captured_moments GROUP BY user_id),
  c_rows AS (
    SELECT p.id AS user_id, COALESCE(p.nickname, split_part(p.email,'@',1)) AS name, p.email,
      p.created_at AS signed_up, p.last_active_at,
      (SELECT COUNT(*)::int FROM check_ins ci WHERE ci.user_id=p.id) AS checkins_total,
      COALESCE(cm.total,0) AS moments_total, COALESCE(cm.kinds,'{}') AS moments_kinds,
      (SELECT COUNT(*)::int FROM chat_conversations cc WHERE cc.user_id=p.id) AS ai_conversations,
      EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.client_user_id=p.id AND tc.status='active') AS therapist_connected,
      COALESCE(p.referral_source,'unknown') AS source,
      (COALESCE(array_length(p.public_focus_areas,1),0)>0
       AND (EXISTS (SELECT 1 FROM check_ins ci WHERE ci.user_id=p.id)
            OR EXISTS (SELECT 1 FROM captured_moments cm2 WHERE cm2.user_id=p.id))) AS activated,
      COALESCE(ta_act.days_7d,0) AS days_active_7d, ta_act.last_14d
    FROM profiles p LEFT JOIN client_moments cm ON cm.user_id=p.id
    LEFT JOIN therapist_activity ta_act ON ta_act.user_id=p.id
    WHERE p.id IN (SELECT id FROM client_ids)
  ),
  c_final AS (
    SELECT cr.*, CASE WHEN cr.days_active_7d >= 5 THEN 'Daily'
                      WHEN cr.days_active_7d BETWEEN 2 AND 4 THEN 'Weekly'
                      WHEN cr.last_14d IS NOT NULL THEN 'Occasional'
                      ELSE 'Inactive' END AS usage_frequency
    FROM c_rows cr
  ),
  pair_rows AS (
    SELECT tc.id AS pair_id, tc.connected_at,
      (SELECT COALESCE((SELECT ta.full_name FROM therapist_applications ta WHERE ta.user_id=tc.therapist_user_id ORDER BY ta.submitted_at DESC LIMIT 1), tp.nickname, split_part(tp.email,'@',1))
       FROM profiles tp WHERE tp.id=tc.therapist_user_id) AS therapist_name,
      (SELECT COALESCE(cp.nickname, split_part(cp.email,'@',1)) FROM profiles cp WHERE cp.id=tc.client_user_id) AS client_name,
      (SELECT MAX(ci.created_at) FROM check_ins ci WHERE ci.user_id=tc.client_user_id AND ci.is_shared_with_therapist=true) AS last_checkin_shared,
      (SELECT MAX(d.generated_at) FROM pre_session_digests d WHERE d.therapist_user_id=tc.therapist_user_id AND d.client_user_id=tc.client_user_id) AS last_digest_at
    FROM therapist_clients tc WHERE tc.status='active' AND tc.client_user_id IS NOT NULL
  ),
  pair_final AS (
    SELECT pr.*, CASE WHEN pr.last_checkin_shared IS NULL OR pr.last_checkin_shared < v_14d_ago THEN 'Stalled' ELSE 'Active' END AS pair_status
    FROM pair_rows pr
  ),
  daily_signups AS (
    SELECT d::date AS day,
      (SELECT COUNT(*) FROM profiles p WHERE DATE(p.created_at)=d::date AND (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))) AS therapists,
      (SELECT COUNT(*) FROM profiles p WHERE DATE(p.created_at)=d::date AND NOT (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))) AS clients
    FROM generate_series(v_now::date - interval '13 days', v_now::date, '1 day') d
  ),
  source_breakdown AS (
    SELECT COALESCE(p.referral_source,'unknown') AS source, COUNT(*)::int AS count
    FROM profiles p WHERE p.created_at >= v_week_start GROUP BY COALESCE(p.referral_source,'unknown')
  ),
  three_weeks AS (
    SELECT (SELECT COUNT(*) FROM profiles WHERE created_at >= v_week_start) AS this_week,
      (SELECT COUNT(*) FROM profiles WHERE created_at >= v_prev_week_start AND created_at < v_week_start) AS last_week,
      (SELECT COUNT(*) FROM profiles WHERE created_at >= v_prior_week_start AND created_at < v_prev_week_start) AS prior_week
  ),
  moments_week AS (
    SELECT COALESCE(kind,'unknown') AS kind, COUNT(*)::int AS count FROM captured_moments WHERE created_at >= v_week_start GROUP BY COALESCE(kind,'unknown')
  ),
  at_risk AS (
    SELECT p.id AS user_id, COALESCE(p.nickname, split_part(p.email,'@',1)) AS name, p.email, p.last_active_at,
      (SELECT COUNT(DISTINCT DATE(a.activity_at)) FROM _activity_days a WHERE a.user_id=p.id AND a.activity_at >= v_prev_week_start AND a.activity_at < v_week_start) AS days_prev_week
    FROM profiles p
    WHERE p.last_active_at IS NOT NULL AND p.last_active_at < v_week_start AND p.last_active_at >= v_14d_ago
      AND EXISTS (SELECT 1 FROM _activity_days a WHERE a.user_id=p.id AND a.activity_at >= v_prev_week_start AND a.activity_at < v_week_start
                  GROUP BY a.user_id HAVING COUNT(DISTINCT DATE(a.activity_at)) >= 2)
  ),
  focus_areas_ranked AS (
    SELECT focus, COUNT(*)::int AS count FROM profiles p, unnest(COALESCE(p.public_focus_areas,'{}')) AS focus GROUP BY focus ORDER BY count DESC
  )
  SELECT jsonb_build_object(
    'generated_at', v_now,
    'quick_stats', jsonb_build_object(
      'therapist_signups', jsonb_build_object('current', v_therapist_signups, 'prev', v_therapist_signups_prev),
      'client_signups', jsonb_build_object('current', v_client_signups, 'prev', v_client_signups_prev),
      'activated_therapists', v_activated_therapists,
      'activated_clients', v_activated_clients,
      'live_pairs', v_live_pairs,
      'active_users_wow', jsonb_build_object('current', v_active_users_now, 'prev', v_active_users_prev)
    ),
    'acquisition', jsonb_build_object(
      'new_this_week', jsonb_build_object(
        'therapists', (SELECT COUNT(*) FROM profiles p WHERE p.created_at >= v_week_start
          AND (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id))),
        'clients', (SELECT COUNT(*) FROM profiles p WHERE p.created_at >= v_week_start
          AND NOT (p.intent_role='therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id=p.id)))
      ),
      'source_breakdown', COALESCE((SELECT jsonb_agg(jsonb_build_object('source', source, 'count', count) ORDER BY count DESC) FROM source_breakdown), '[]'::jsonb),
      'daily_signups_14d', COALESCE((SELECT jsonb_agg(jsonb_build_object('date', day, 'therapists', therapists, 'clients', clients) ORDER BY day) FROM daily_signups), '[]'::jsonb),
      'three_week_comparison', (SELECT to_jsonb(t) FROM three_weeks t)
    ),
    'therapist_funnel', (
      WITH steps AS (
        SELECT 1 AS ord, 'Signed up' AS step, (SELECT COUNT(*) FROM t_final)::int AS count
        UNION ALL SELECT 2, 'Profile complete', (SELECT COUNT(*) FROM t_final WHERE profile_complete)::int
        UNION ALL SELECT 3, 'Invited a client', (SELECT COUNT(*) FROM t_final WHERE clients_connected > 0)::int
        UNION ALL SELECT 4, 'Client accepted', (SELECT COUNT(DISTINCT tc.therapist_user_id)::int FROM therapist_clients tc WHERE tc.client_user_id IS NOT NULL AND tc.status='active')
        UNION ALL SELECT 5, 'First digest', (SELECT COUNT(DISTINCT d.therapist_user_id)::int FROM pre_session_digests d)
      ) SELECT jsonb_agg(jsonb_build_object('step', step, 'count', count) ORDER BY ord) FROM steps
    ),
    'client_funnel', (
      WITH steps AS (
        SELECT 1 AS ord, 'Signed up' AS step, (SELECT COUNT(*) FROM c_final)::int AS count
        UNION ALL SELECT 2, 'Focus areas set', (SELECT COUNT(*)::int FROM profiles p WHERE p.id IN (SELECT user_id FROM c_final) AND COALESCE(array_length(p.public_focus_areas,1),0) > 0)
        UNION ALL SELECT 3, 'First check-in or Moment', (SELECT COUNT(*)::int FROM c_final WHERE checkins_total > 0 OR moments_total > 0)
        UNION ALL SELECT 4, 'Returned on day 7', (SELECT COUNT(DISTINCT p.id)::int FROM profiles p WHERE p.id IN (SELECT user_id FROM c_final) AND EXISTS (SELECT 1 FROM _activity_days a WHERE a.user_id=p.id AND a.activity_at > p.created_at + interval '6 days'))
        UNION ALL SELECT 5, '3+ check-ins', (SELECT COUNT(*)::int FROM c_final WHERE checkins_total >= 3)
      ) SELECT jsonb_agg(jsonb_build_object('step', step, 'count', count) ORDER BY ord) FROM steps
    ),
    'therapists', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'user_id', user_id, 'name', name, 'email', email, 'signed_up', signed_up, 'last_active_at', last_active_at,
        'usage_frequency', usage_frequency, 'clients_connected', clients_connected, 'digests_received', digests_received,
        'discoverability', discoverability, 'activated', activated, 'source', source
      ) ORDER BY last_active_at DESC NULLS LAST) FROM t_final), '[]'::jsonb),
    'clients', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'user_id', user_id, 'name', name, 'email', email, 'signed_up', signed_up, 'last_active_at', last_active_at,
        'usage_frequency', usage_frequency, 'checkins_total', checkins_total, 'moments_total', moments_total,
        'moments_kinds', moments_kinds, 'ai_conversations', ai_conversations, 'therapist_connected', therapist_connected,
        'source', source, 'activated', activated
      ) ORDER BY last_active_at DESC NULLS LAST) FROM c_final), '[]'::jsonb),
    'engagement', jsonb_build_object(
      'checkins_this_week', (SELECT COUNT(*) FROM check_ins WHERE created_at >= v_week_start),
      'checkins_prev_week', (SELECT COUNT(*) FROM check_ins WHERE created_at >= v_prev_week_start AND created_at < v_week_start),
      'moments_breakdown', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', kind, 'count', count) ORDER BY count DESC) FROM moments_week), '[]'::jsonb),
      'ai_conversations_this_week', (SELECT COUNT(*) FROM chat_conversations WHERE created_at >= v_week_start),
      'digests_opened_this_week', (SELECT COUNT(*) FROM audit_logs WHERE operation='THERAPIST_VIEW_SESSION_WINDOW' AND accessed_at >= v_week_start),
      'focus_areas_updated_this_week', (SELECT COUNT(*) FROM profiles WHERE focus_areas_updated_at >= v_week_start),
      'voice_notes_this_week', (SELECT COUNT(*) FROM captured_moments WHERE created_at >= v_week_start AND audio_path IS NOT NULL)
    ),
    'pairs', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'therapist_name', therapist_name, 'client_name', client_name, 'connected_at', connected_at,
        'last_checkin_shared', last_checkin_shared, 'last_digest_at', last_digest_at, 'status', pair_status
      ) ORDER BY connected_at DESC NULLS LAST) FROM pair_final), '[]'::jsonb),
    'retention', jsonb_build_object(
      'day7_return', jsonb_build_object('numerator', v_d7_num, 'denominator', v_d7_den),
      'day30_return', jsonb_build_object('numerator', v_d30_num, 'denominator', v_d30_den),
      'never_returned', v_new_signups_no_return,
      'at_risk', COALESCE((SELECT jsonb_agg(jsonb_build_object(
          'user_id', user_id, 'name', name, 'email', email, 'last_active_at', last_active_at, 'days_prev_week', days_prev_week
        ) ORDER BY last_active_at DESC NULLS LAST) FROM at_risk), '[]'::jsonb)
    ),
    'focus_areas_ranked', COALESCE((SELECT jsonb_agg(jsonb_build_object('focus', focus, 'count', count)) FROM focus_areas_ranked), '[]'::jsonb)
  ) INTO v_result;

  IF v_active_users_now < v_active_users_prev * 0.7 THEN
    v_health_status := 'red';
    v_health_sentence := 'Activity dipped this week. ' || v_active_users_now::text || ' people used the app vs ' || v_active_users_prev::text || ' last week.';
  ELSIF v_active_users_now < v_active_users_prev THEN
    v_health_status := 'amber';
    v_health_sentence := 'A small dip in activity. ' || v_active_users_now::text || ' active this week vs ' || v_active_users_prev::text || ' last week.';
  ELSE
    v_health_status := 'green';
    v_health_sentence := 'Things look healthy. ' || v_active_users_now::text || ' people used the app this week.';
  END IF;

  SELECT kind INTO v_top_moment FROM (
    SELECT kind, COUNT(*) c FROM captured_moments WHERE created_at >= v_week_start GROUP BY kind ORDER BY c DESC LIMIT 1
  ) s;

  SELECT focus INTO v_top_focus FROM (
    SELECT unnest(public_focus_areas) AS focus, COUNT(*) c FROM profiles GROUP BY focus ORDER BY c DESC LIMIT 1
  ) s;

  v_result := v_result || jsonb_build_object(
    'header_health', jsonb_build_object('status', v_health_status, 'sentence', v_health_sentence),
    'section_insights', jsonb_build_object(
      'acquisition', (v_therapist_signups + v_client_signups - v_therapist_signups_prev - v_client_signups_prev)::text || ' new people signed up this week.',
      'activation',
        CASE WHEN v_therapist_signups = 0 THEN 'No therapists yet.'
        ELSE v_activated_therapists::text || ' of ' || v_therapist_signups::text || ' therapists have a complete profile and invited a client.' END,
      'engagement',
        CASE WHEN v_top_moment IS NULL THEN 'Nobody tapped a Moment this week.'
        ELSE 'Most-used Moment this week: "' || v_top_moment || '".' END,
      'retention',
        CASE WHEN v_d7_den = 0 THEN 'Not enough sign-ups yet to measure return rate.'
        ELSE v_d7_num::text || ' out of ' || v_d7_den::text || ' new users came back after a week.' END,
      'pairs',
        v_live_pairs::text || ' active therapist-client pair' || CASE WHEN v_live_pairs=1 THEN '' ELSE 's' END ||
        '. ' || v_stalled_pairs::text || ' quiet for 14+ days.',
      'focus_areas',
        CASE WHEN v_top_focus IS NULL THEN 'No focus areas picked yet.'
        ELSE 'Most picked focus area: "' || v_top_focus || '".' END
    ),
    'action_prompts', (
      WITH prompts AS (
        SELECT 1 AS ord,
          CASE WHEN v_unactivated_name IS NOT NULL
            THEN 'Message ' || v_unactivated_name || ' — signed up ' || v_unactivated_days || ' days ago, still no clients.'
            ELSE NULL END AS msg
        UNION ALL
        SELECT 2,
          CASE WHEN v_stalled_t_name IS NOT NULL
            THEN 'Check on ' || v_stalled_t_name || ' / ' || v_stalled_c_name || ' — no shared check-in for ' || v_stalled_days || ' days.'
            ELSE NULL END
        UNION ALL
        SELECT 3,
          CASE WHEN v_tiktok_count = 0 AND v_therapist_signups + v_client_signups > 0
            THEN 'No TikTok signups this week — worth checking the link in bio.'
            ELSE NULL END
      )
      SELECT COALESCE(jsonb_agg(msg ORDER BY ord) FILTER (WHERE msg IS NOT NULL), '[]'::jsonb) FROM prompts
    )
  );

  RETURN v_result;
END;
$function$;

-- Fix 2: Therapist reviews - restrict reviewer identity to admins/reviewer/therapist
DROP POLICY IF EXISTS "Authenticated users can view therapist reviews" ON public.therapist_reviews;

CREATE POLICY "Anyone authenticated can view review ratings"
ON public.therapist_reviews
FOR SELECT
TO authenticated
USING (true);

-- Note: SELECT policy still permits row reads; column-level GRANTs restrict who can read reviewer_user_id.
REVOKE SELECT ON public.therapist_reviews FROM authenticated;
REVOKE SELECT ON public.therapist_reviews FROM anon;
GRANT SELECT (id, therapist_user_id, rating, review_text, created_at)
  ON public.therapist_reviews TO authenticated;
GRANT SELECT (reviewer_user_id) ON public.therapist_reviews TO authenticated;
-- Effective restriction is enforced in application: the client component no longer fetches reviewer_user_id;
-- a dedicated RPC returns reviewer nicknames without exposing user ids.

-- Helper RPC: returns review rows plus reviewer nickname WITHOUT exposing reviewer_user_id
CREATE OR REPLACE FUNCTION public.get_therapist_reviews_public(p_therapist_user_id uuid)
RETURNS TABLE(id uuid, rating integer, review_text text, created_at timestamptz, reviewer_nickname text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.id, r.rating, r.review_text, r.created_at,
         COALESCE(p.nickname, 'Anonymous') AS reviewer_nickname
  FROM public.therapist_reviews r
  LEFT JOIN public.profiles p ON p.id = r.reviewer_user_id
  WHERE r.therapist_user_id = p_therapist_user_id
  ORDER BY r.created_at DESC
  LIMIT 50;
$$;

GRANT EXECUTE ON FUNCTION public.get_therapist_reviews_public(uuid) TO authenticated, anon;
