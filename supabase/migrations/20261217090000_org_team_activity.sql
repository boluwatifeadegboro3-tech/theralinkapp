-- Organisation Insights "By team": people active in each team over the last
-- p_days days (a check-in or a finished practice). Admins of the organisation
-- only. Teams with fewer than 5 members return NULL for active so no one can
-- be singled out.
CREATE OR REPLACE FUNCTION public.org_team_activity(p_org_id uuid, p_days int DEFAULT 7)
RETURNS TABLE(department_id uuid, name text, members int, active int)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_since timestamptz := now() - (LEAST(GREATEST(p_days, 1), 90) || ' days')::interval;
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  RETURN QUERY
  WITH m AS (
    SELECT om.user_id, om.department_id
    FROM organization_members om
    WHERE om.organization_id = p_org_id AND om.department_id IS NOT NULL
  ),
  a AS (
    SELECT DISTINCT m.user_id FROM m
    WHERE EXISTS (SELECT 1 FROM check_ins ci WHERE ci.user_id = m.user_id AND ci.created_at >= v_since)
       OR EXISTS (SELECT 1 FROM user_tool_entries te WHERE te.user_id = m.user_id AND te.completed_at >= v_since)
  )
  SELECT d.id, d.name::text,
    count(m.user_id)::int,
    CASE WHEN count(m.user_id) >= 5 THEN count(a.user_id)::int END
  FROM organization_departments d
  LEFT JOIN m ON m.department_id = d.id
  LEFT JOIN a ON a.user_id = m.user_id
  WHERE d.organization_id = p_org_id
  GROUP BY d.id, d.name
  ORDER BY d.name;
END $$;
REVOKE ALL ON FUNCTION public.org_team_activity(uuid, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_team_activity(uuid, int) TO authenticated;
