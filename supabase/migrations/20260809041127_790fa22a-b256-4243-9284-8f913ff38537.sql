CREATE OR REPLACE FUNCTION public.founder_platform_analytics()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _email text;
  _overview jsonb; _growth jsonb; _retention jsonb; _wellbeing jsonb;
  _ai jsonb; _therapists jsonb; _community jsonb; _revenue jsonb;
  _notifications jsonb; _features jsonb; _snapshot jsonb;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = auth.uid();
  IF _email IS DISTINCT FROM 'boluwatifeadegboro3@gmail.com' THEN
    RAISE EXCEPTION 'Not authorised';
  END IF;

  SELECT jsonb_build_object(
    'total_users', count(*),
    'online_now', count(*) FILTER (WHERE p.last_active_at > now() - interval '2 minutes'),
    'active_today', count(*) FILTER (WHERE p.last_active_at > now() - interval '24 hours'),
    'new_today', count(*) FILTER (WHERE p.created_at > date_trunc('day', now())),
    'new_this_week', count(*) FILTER (WHERE p.created_at > now() - interval '7 days'),
    'dau', count(*) FILTER (WHERE p.last_active_at > now() - interval '24 hours'),
    'wau', count(*) FILTER (WHERE p.last_active_at > now() - interval '7 days'),
    'mau', count(*) FILTER (WHERE p.last_active_at > now() - interval '30 days'),
    'stickiness', CASE WHEN count(*) FILTER (WHERE p.last_active_at > now() - interval '30 days') > 0
      THEN round(100.0 * count(*) FILTER (WHERE p.last_active_at > now() - interval '24 hours')
        / count(*) FILTER (WHERE p.last_active_at > now() - interval '30 days')) ELSE 0 END,
    'total_therapists', count(*) FILTER (WHERE EXISTS (
        SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role))
  ) INTO _overview FROM public.profiles p;

  _overview := _overview
    || jsonb_build_object('connected_pairs', (SELECT count(*) FROM public.therapist_clients WHERE status = 'active' AND coalesce(is_demo,false) = false))
    || jsonb_build_object('communities', (SELECT count(*) FROM public.circles))
    || jsonb_build_object('ai_conversations_today', (SELECT count(*) FROM public.chat_conversations WHERE created_at > date_trunc('day', now())));

  SELECT jsonb_build_object(
    'countries', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT coalesce(country,'Unknown') AS label, count(*) AS count
        FROM public.profiles GROUP BY 1 ORDER BY 2 DESC LIMIT 12) x), '[]'::jsonb),
    'sources', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT coalesce(nullif(source_label,''), coalesce(nullif(utm_source,''),'Direct')) AS label, count(*) AS count
        FROM public.signup_attributions GROUP BY 1 ORDER BY 2 DESC LIMIT 12) x), '[]'::jsonb),
    'daily_signups', coalesce((SELECT jsonb_agg(x ORDER BY x.day) FROM (
        SELECT date_trunc('day', created_at)::date AS day, count(*) AS count
        FROM public.profiles WHERE created_at > now() - interval '30 days' GROUP BY 1) x), '[]'::jsonb)
  ) INTO _growth;

  WITH cohort AS (SELECT id, created_at, last_active_at FROM public.profiles)
  SELECT jsonb_build_object(
    'd1', (SELECT count(*) FROM cohort WHERE created_at < now() - interval '1 day' AND last_active_at > created_at + interval '1 day'),
    'd7', (SELECT count(*) FROM cohort WHERE created_at < now() - interval '7 days' AND last_active_at > created_at + interval '7 days'),
    'd30', (SELECT count(*) FROM cohort WHERE created_at < now() - interval '30 days' AND last_active_at > created_at + interval '30 days'),
    'd60', (SELECT count(*) FROM cohort WHERE created_at < now() - interval '60 days' AND last_active_at > created_at + interval '60 days'),
    'd90', (SELECT count(*) FROM cohort WHERE created_at < now() - interval '90 days' AND last_active_at > created_at + interval '90 days'),
    'never_returned', (SELECT count(*) FROM cohort WHERE last_active_at IS NULL OR last_active_at < created_at + interval '1 hour'),
    'inactive_30d', (SELECT count(*) FROM cohort WHERE last_active_at < now() - interval '30 days'),
    'returning_7d', (SELECT count(*) FROM cohort WHERE last_active_at > now() - interval '7 days' AND created_at < now() - interval '7 days')
  ) INTO _retention;

  SELECT jsonb_build_object(
    'avg_mood', round(avg(mood_int)::numeric, 2),
    'avg_stress', round(avg(stress_int)::numeric, 2),
    'avg_sleep', round(avg(sleep_quality_int)::numeric, 2),
    'avg_energy', round(avg(energy_level_int)::numeric, 2),
    'checkins_30d', count(*),
    'mood_distribution', coalesce((SELECT jsonb_agg(x ORDER BY x.mood) FROM (
        SELECT mood_int AS mood, count(*) AS count FROM public.check_ins
        WHERE created_at > now() - interval '30 days' AND mood_int IS NOT NULL GROUP BY 1) x), '[]'::jsonb),
    'dimensions', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT dimension::text AS label, round(avg(status_score)::numeric,1) AS score, count(*) AS users
        FROM public.wellbeing_dimensions GROUP BY 1 ORDER BY 2 ASC LIMIT 12) x), '[]'::jsonb),
    'assessments', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT assessment_type AS label, count(*) AS count, round(avg(total_score)::numeric,1) AS avg_score
        FROM public.clinical_assessments GROUP BY 1 ORDER BY 2 DESC) x), '[]'::jsonb)
  ) INTO _wellbeing FROM public.check_ins WHERE created_at > now() - interval '30 days';

  SELECT jsonb_build_object(
    'conversations_today', (SELECT count(*) FROM public.chat_conversations WHERE created_at > date_trunc('day', now())),
    'conversations_7d', (SELECT count(*) FROM public.chat_conversations WHERE created_at > now() - interval '7 days'),
    'messages_7d', (SELECT count(*) FROM public.chat_messages WHERE created_at > now() - interval '7 days'),
    'avg_messages_per_conversation', (SELECT round(avg(c)::numeric,1) FROM (
        SELECT count(*) AS c FROM public.chat_messages GROUP BY conversation_id) t),
    'active_ai_users_7d', (SELECT count(DISTINCT user_id) FROM public.ai_chat_usage WHERE date > (now() - interval '7 days')::date)
  ) INTO _ai;

  SELECT jsonb_build_object(
    'total', (SELECT count(*) FROM public.user_roles WHERE role = 'therapist'::app_role),
    'pending', (SELECT count(*) FROM public.therapist_applications WHERE status = 'pending'),
    'approved', (SELECT count(*) FROM public.therapist_applications WHERE status = 'approved'),
    'rejected', (SELECT count(*) FROM public.therapist_applications WHERE status = 'rejected'),
    'active_pairs', (SELECT count(*) FROM public.therapist_clients WHERE status = 'active' AND coalesce(is_demo,false) = false),
    'avg_clients_per_therapist', (SELECT round(avg(c)::numeric,1) FROM (
        SELECT count(*) AS c FROM public.therapist_clients WHERE status='active' GROUP BY therapist_user_id) t),
    'messages_30d', (SELECT count(*) FROM public.therapist_client_messages WHERE created_at > now() - interval '30 days'),
    'active_therapists_7d', (SELECT count(*) FROM public.profiles p
        WHERE p.last_active_at > now() - interval '7 days'
          AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role))
  ) INTO _therapists;

  SELECT jsonb_build_object(
    'circles', (SELECT count(*) FROM public.circles),
    'members_active', (SELECT count(*) FROM public.circle_members WHERE status = 'active'),
    'waitlist', (SELECT count(*) FROM public.circle_members WHERE status = 'waitlist'),
    'joined_7d', (SELECT count(*) FROM public.circle_members WHERE joined_at > now() - interval '7 days'),
    'moderation_queue', (SELECT count(*) FROM public.safeguarding_alerts),
    'top_circles', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT c.title AS label, count(m.id) AS count
        FROM public.circles c LEFT JOIN public.circle_members m ON m.circle_id = c.id AND m.status='active'
        GROUP BY c.title ORDER BY 2 DESC LIMIT 8) x), '[]'::jsonb)
  ) INTO _community;

  SELECT jsonb_build_object(
    'therapist_subscriptions', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT coalesce(tier,'unknown') AS label, count(*) AS count
        FROM public.therapist_subscriptions GROUP BY 1 ORDER BY 2 DESC) x), '[]'::jsonb),
    'paying_therapists', (SELECT count(*) FROM public.therapist_subscriptions WHERE status = 'active' AND tier <> 'free'),
    'free_therapists', (SELECT count(*) FROM public.therapist_subscriptions WHERE tier = 'free' OR status <> 'active'),
    'lapsed', (SELECT count(*) FROM public.therapist_subscriptions WHERE lapsed_at IS NOT NULL)
  ) INTO _revenue;

  SELECT jsonb_build_object(
    'push_subscribers', (SELECT count(*) FROM public.push_subscriptions),
    'in_app_sent_7d', (SELECT count(*) FROM public.notifications WHERE created_at > now() - interval '7 days'),
    'in_app_read_7d', (SELECT count(*) FROM public.notifications WHERE created_at > now() - interval '7 days' AND read_at IS NOT NULL),
    'emails_sent_7d', (SELECT count(*) FROM public.email_send_log WHERE created_at > now() - interval '7 days'),
    'emails_failed_7d', (SELECT count(*) FROM public.email_send_log WHERE created_at > now() - interval '7 days' AND status <> 'sent'),
    'unsubscribed', (SELECT count(*) FROM public.suppressed_emails)
  ) INTO _notifications;

  SELECT jsonb_build_object(
    'feature_usage_30d', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT feature AS label, sum(usage_count)::int AS count, count(DISTINCT user_id) AS users
        FROM public.daily_feature_usage WHERE date > (now() - interval '30 days')::date
        GROUP BY 1 ORDER BY 2 DESC LIMIT 20) x), '[]'::jsonb),
    'tools_30d', coalesce((SELECT jsonb_agg(x) FROM (
        SELECT tool_type AS label, count(*) AS count FROM public.user_tool_entries
        WHERE created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 20) x), '[]'::jsonb),
    'core_30d', jsonb_build_object(
      'check_ins', (SELECT count(*) FROM public.check_ins WHERE created_at > now() - interval '30 days'),
      'journals', (SELECT count(*) FROM public.reflections WHERE created_at > now() - interval '30 days'),
      'ai_chats', (SELECT count(*) FROM public.chat_conversations WHERE created_at > now() - interval '30 days'),
      'assessments', (SELECT count(*) FROM public.clinical_assessments WHERE created_at > now() - interval '30 days')
    )
  ) INTO _features;

  SELECT jsonb_build_object(
    'new_users', jsonb_build_object(
      'today', (SELECT count(*) FROM public.profiles WHERE created_at > date_trunc('day', now())),
      'yesterday', (SELECT count(*) FROM public.profiles WHERE created_at >= date_trunc('day', now()) - interval '1 day' AND created_at < date_trunc('day', now()))),
    'check_ins', jsonb_build_object(
      'today', (SELECT count(*) FROM public.check_ins WHERE created_at > date_trunc('day', now())),
      'yesterday', (SELECT count(*) FROM public.check_ins WHERE created_at >= date_trunc('day', now()) - interval '1 day' AND created_at < date_trunc('day', now()))),
    'journals', jsonb_build_object(
      'today', (SELECT count(*) FROM public.reflections WHERE created_at > date_trunc('day', now())),
      'yesterday', (SELECT count(*) FROM public.reflections WHERE created_at >= date_trunc('day', now()) - interval '1 day' AND created_at < date_trunc('day', now()))),
    'ai_chats', jsonb_build_object(
      'today', (SELECT count(*) FROM public.chat_conversations WHERE created_at > date_trunc('day', now())),
      'yesterday', (SELECT count(*) FROM public.chat_conversations WHERE created_at >= date_trunc('day', now()) - interval '1 day' AND created_at < date_trunc('day', now()))),
    'active_users', jsonb_build_object(
      'today', (SELECT count(*) FROM public.profiles WHERE last_active_at > date_trunc('day', now())),
      'yesterday', (SELECT count(*) FROM public.profiles WHERE last_active_at >= date_trunc('day', now()) - interval '1 day' AND last_active_at < date_trunc('day', now())))
  ) INTO _snapshot;

  RETURN jsonb_build_object(
    'generated_at', now(),
    'overview', _overview,
    'growth', _growth,
    'retention', _retention,
    'wellbeing', _wellbeing,
    'ai', _ai,
    'therapists', _therapists,
    'community', _community,
    'revenue', _revenue,
    'notifications', _notifications,
    'features', _features,
    'snapshot', _snapshot
  );
END;
$function$;