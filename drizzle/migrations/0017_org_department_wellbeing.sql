CREATE OR REPLACE FUNCTION public.org_department_wellbeing(p_org_id uuid)
RETURNS TABLE(department_id uuid, members int, active_members int, avg_mood numeric, avg_stress numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  RETURN QUERY
  WITH m AS (SELECT om.user_id, om.department_id FROM organization_members om WHERE om.organization_id = p_org_id AND om.department_id IS NOT NULL),
  c AS (SELECT ci.user_id, ci.mood_int, ci.stress_int FROM check_ins ci WHERE ci.created_at >= now() - interval '7 days')
  SELECT m.department_id,
    count(DISTINCT m.user_id)::int,
    count(DISTINCT c.user_id)::int,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.mood_int)::numeric,1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.stress_int)::numeric,1) END
  FROM m LEFT JOIN c ON c.user_id = m.user_id
  GROUP BY m.department_id;
END $$;
REVOKE ALL ON FUNCTION public.org_department_wellbeing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_department_wellbeing(uuid) TO authenticated;