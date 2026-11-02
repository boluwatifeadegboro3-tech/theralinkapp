CREATE OR REPLACE FUNCTION public.org_wellbeing_trend(p_org_id uuid, p_weeks int DEFAULT 8)
RETURNS TABLE(week_start date, active_members int, check_ins int, avg_mood numeric, avg_stress numeric, avg_sleep numeric, tools_completed int)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  RETURN QUERY
  WITH m AS (SELECT user_id FROM organization_members WHERE organization_id = p_org_id),
  w AS (SELECT generate_series(date_trunc('week', now()) - ((LEAST(GREATEST(p_weeks,1),26) - 1) || ' weeks')::interval, date_trunc('week', now()), '1 week')::date AS ws),
  c AS (
    SELECT date_trunc('week', ci.created_at)::date ws, ci.user_id, ci.mood_int, ci.stress_int, ci.sleep_quality_int
    FROM check_ins ci JOIN m ON m.user_id = ci.user_id
    WHERE ci.created_at >= (SELECT min(ws) FROM w)
  ),
  t AS (
    SELECT date_trunc('week', te.completed_at)::date ws, count(*)::int n
    FROM user_tool_entries te JOIN m ON m.user_id = te.user_id
    WHERE te.completed_at >= (SELECT min(ws) FROM w) GROUP BY 1
  )
  SELECT w.ws,
    count(DISTINCT c.user_id)::int,
    count(c.user_id)::int,
    -- Privacy: averages hidden unless at least 5 different members contributed that week.
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.mood_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.stress_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.sleep_quality_int)::numeric, 1) END,
    COALESCE(max(t.n), 0)::int
  FROM w LEFT JOIN c ON c.ws = w.ws LEFT JOIN t ON t.ws = w.ws
  GROUP BY w.ws ORDER BY w.ws;
END $$;
REVOKE ALL ON FUNCTION public.org_wellbeing_trend(uuid, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_wellbeing_trend(uuid, int) TO authenticated;