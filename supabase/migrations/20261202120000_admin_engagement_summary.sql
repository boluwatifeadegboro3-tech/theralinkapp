-- Measurement for the pilot: is anyone coming back, and what do they finish?
--
-- Computed from records the app already keeps (check-ins, Moments, journal
-- entries, Thera conversations, completed steps, homework), so nothing new is
-- collected about anyone and the history is available from day one. Returns
-- counts and rates only: no user ids, no content. Admins only.
CREATE OR REPLACE FUNCTION public.admin_engagement_summary(p_days integer DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_days integer := LEAST(GREATEST(COALESCE(p_days, 30), 1), 365);
  v_since timestamptz := now() - make_interval(days => v_days);
  v_result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  WITH activity AS (
    SELECT user_id, created_at AS at FROM check_ins
    UNION ALL
    SELECT c.user_id, m.created_at FROM chat_messages m JOIN chat_conversations c ON c.id = m.conversation_id WHERE m.role = 'user'
    UNION ALL
    SELECT user_id, completed_at FROM action_completions WHERE completed_at IS NOT NULL
    UNION ALL
    SELECT user_id, created_at FROM user_tool_entries
  ),
  people AS (
    SELECT p.id AS user_id, p.created_at
    FROM profiles p
    WHERE NOT EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = p.id AND r.role IN ('therapist', 'admin'))
  ),
  -- Returned in week 2: active between day 7 and day 14 after joining.
  d7 AS (
    SELECT p.user_id,
      EXISTS (SELECT 1 FROM activity a WHERE a.user_id = p.user_id
              AND a.at >= p.created_at + interval '7 days' AND a.at < p.created_at + interval '14 days') AS returned
    FROM people p
    WHERE p.created_at < now() - interval '14 days' AND p.created_at >= now() - interval '74 days'
  ),
  -- Still coming back a month in: active between day 30 and day 37.
  d30 AS (
    SELECT p.user_id,
      EXISTS (SELECT 1 FROM activity a WHERE a.user_id = p.user_id
              AND a.at >= p.created_at + interval '30 days' AND a.at < p.created_at + interval '37 days') AS returned
    FROM people p
    WHERE p.created_at < now() - interval '37 days' AND p.created_at >= now() - interval '97 days'
  ),
  thera AS (
    SELECT c.id
    FROM chat_conversations c
    JOIN chat_messages m ON m.conversation_id = c.id AND m.role = 'user'
    WHERE c.created_at >= v_since
    GROUP BY c.id
    HAVING count(*) >= 3
  )
  SELECT jsonb_build_object(
    'window_days', v_days,
    'new_people', (SELECT count(*) FROM people WHERE created_at >= v_since),
    'active_7_days', (SELECT count(DISTINCT a.user_id) FROM activity a JOIN people p USING (user_id) WHERE a.at >= now() - interval '7 days'),
    'active_in_window', (SELECT count(DISTINCT a.user_id) FROM activity a JOIN people p USING (user_id) WHERE a.at >= v_since),
    'return_week_2', jsonb_build_object('cohort', (SELECT count(*) FROM d7), 'returned', (SELECT count(*) FROM d7 WHERE returned)),
    'return_month_1', jsonb_build_object('cohort', (SELECT count(*) FROM d30), 'returned', (SELECT count(*) FROM d30 WHERE returned)),
    'check_ins', (SELECT count(*) FROM check_ins WHERE created_at >= v_since AND entry_type = 'check_in'),
    'moments', (SELECT count(*) FROM check_ins WHERE created_at >= v_since AND entry_type = 'moment'),
    'journal_entries', (SELECT count(*) FROM check_ins WHERE created_at >= v_since AND entry_type = 'journal'),
    'steps_completed', (SELECT count(*) FROM action_completions WHERE completed_at >= v_since),
    'steps_helped', (SELECT count(*) FROM action_completions WHERE completed_at >= v_since AND found_helpful IS TRUE),
    'steps_did_not_help', (SELECT count(*) FROM action_completions WHERE completed_at >= v_since AND found_helpful IS FALSE),
    'thera_conversations_3_plus', (SELECT count(*) FROM thera),
    'homework_set', (SELECT count(*) FROM therapist_assignments WHERE created_at >= v_since),
    'homework_completed', (SELECT count(*) FROM therapist_assignments WHERE completed_at >= v_since)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_engagement_summary(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_engagement_summary(integer) TO authenticated;
