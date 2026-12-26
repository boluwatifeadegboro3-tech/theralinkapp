-- Makes three things in the organisation portal really work.
-- 1. The people who look after an organisation can read who has joined and
--    change its name, logo and support details. No rule allowed either, so
--    names were missing and changes were lost without an error.
-- 2. Anyone in an organisation can leave themselves out of its totals. There
--    was a switch for this, but nothing read it. The choice is kept in its own
--    table that only the person can read, so an organisation can never see who
--    left themselves out.
-- 3. "Used Theralink this week" counts a finished practice as well as a
--    check-in, the same as the team numbers already do.
-- Safe to run more than once.
CREATE TABLE IF NOT EXISTS public.org_insights_opt_outs (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.org_insights_opt_outs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.org_insights_opt_outs FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.org_insights_opt_outs TO authenticated;
DROP POLICY IF EXISTS "Only the person reads and changes their choice" ON public.org_insights_opt_outs;
CREATE POLICY "Only the person reads and changes their choice" ON public.org_insights_opt_outs
  FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.org_members_list(p_org_id uuid)
 RETURNS TABLE(id uuid, user_id uuid, role text, joined_at timestamptz, department_id uuid, nickname text, email text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT om.id, om.user_id, om.role::text, om.joined_at, om.department_id, p.nickname::text, p.email::text
  FROM organization_members om LEFT JOIN profiles p ON p.id = om.user_id
  WHERE om.organization_id = p_org_id
  ORDER BY om.joined_at DESC;
END $function$;
REVOKE ALL ON FUNCTION public.org_members_list(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_members_list(uuid) TO authenticated;

-- Changes only what is sent, and only these fields.
CREATE OR REPLACE FUNCTION public.org_update_details(p_org_id uuid, p_changes jsonb)
 RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_settings jsonb;
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised' USING ERRCODE = '42501';
  END IF;
  IF p_changes ? 'name' AND length(btrim(COALESCE(p_changes->>'name', ''))) = 0 THEN
    RAISE EXCEPTION 'name_required';
  END IF;
  -- A logo is only ever a file in this organisation's own folder.
  IF p_changes->>'logo_url' IS NOT NULL AND p_changes->>'logo_url' NOT LIKE p_org_id::text || '/%' THEN
    RAISE EXCEPTION 'invalid_logo';
  END IF;
  SELECT COALESCE(jsonb_object_agg(e.key, left(e.value #>> '{}', 200)), '{}'::jsonb) INTO v_settings
  FROM jsonb_each(p_changes) e
  WHERE e.key IN ('support_line_name', 'support_line_contact', 'wellbeing_contact_name', 'wellbeing_contact_email');
  IF jsonb_typeof(p_changes->'allow_analytics_opt_out') = 'boolean' THEN
    v_settings := v_settings || jsonb_build_object('allow_analytics_opt_out', p_changes->'allow_analytics_opt_out');
  END IF;
  UPDATE organizations o SET
    name = CASE WHEN p_changes ? 'name' THEN left(btrim(p_changes->>'name'), 120) ELSE o.name END,
    type = CASE WHEN p_changes ? 'type' THEN p_changes->>'type' ELSE o.type END,
    logo_url = CASE WHEN p_changes ? 'logo_url' THEN p_changes->>'logo_url' ELSE o.logo_url END,
    settings = COALESCE(o.settings::jsonb, '{}'::jsonb) || v_settings
  WHERE o.id = p_org_id;
END $function$;
REVOKE ALL ON FUNCTION public.org_update_details(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_update_details(uuid, jsonb) TO authenticated;

-- Whether a member is offered the choice to leave themselves out.
CREATE OR REPLACE FUNCTION public.my_org_insights_choice()
 RETURNS jsonb
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'organization_name', o.name,
    'allowed', COALESCE((o.settings->>'allow_analytics_opt_out')::boolean, true),
    'left_out', EXISTS (SELECT 1 FROM org_insights_opt_outs x WHERE x.user_id = auth.uid()))
  FROM organization_members om JOIN organizations o ON o.id = om.organization_id
  WHERE om.user_id = auth.uid()
  LIMIT 1;
$function$;
REVOKE ALL ON FUNCTION public.my_org_insights_choice() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_org_insights_choice() TO authenticated;

CREATE OR REPLACE FUNCTION public.org_department_wellbeing(p_org_id uuid)
 RETURNS TABLE(department_id uuid, members integer, active_members integer, avg_mood numeric, avg_stress numeric)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  IF NOT public.org_license_current(p_org_id) THEN
    RAISE EXCEPTION 'licence ended' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (SELECT om.user_id, om.department_id FROM organization_members om WHERE om.organization_id = p_org_id AND om.department_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM org_insights_opt_outs o WHERE o.user_id = om.user_id)),
  c AS (SELECT ci.user_id, ci.mood_int, ci.stress_int FROM check_ins ci WHERE ci.created_at >= now() - interval '7 days')
  SELECT m.department_id,
    count(DISTINCT m.user_id)::int,
    count(DISTINCT c.user_id)::int,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.mood_int)::numeric,1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.stress_int)::numeric,1) END
  FROM m LEFT JOIN c ON c.user_id = m.user_id
  GROUP BY m.department_id;
END $function$;

-- Members stays the whole team: a smaller number would show that someone left
-- themselves out. Teams with fewer than 5 people taking part stay hidden.
CREATE OR REPLACE FUNCTION public.org_team_activity(p_org_id uuid, p_days integer DEFAULT 7)
 RETURNS TABLE(department_id uuid, name text, members integer, active integer)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_since timestamptz := now() - (LEAST(GREATEST(p_days, 1), 90) || ' days')::interval;
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  IF NOT public.org_license_current(p_org_id) THEN
    RAISE EXCEPTION 'licence ended' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (
    SELECT om.user_id, om.department_id,
      EXISTS (SELECT 1 FROM org_insights_opt_outs o WHERE o.user_id = om.user_id) AS left_out
    FROM organization_members om
    WHERE om.organization_id = p_org_id AND om.department_id IS NOT NULL
  ),
  a AS (
    SELECT DISTINCT m.user_id FROM m
    WHERE NOT m.left_out
      AND (EXISTS (SELECT 1 FROM check_ins ci WHERE ci.user_id = m.user_id AND ci.created_at >= v_since)
        OR EXISTS (SELECT 1 FROM user_tool_entries te WHERE te.user_id = m.user_id AND te.completed_at >= v_since))
  )
  SELECT d.id, d.name::text,
    count(m.user_id)::int,
    CASE WHEN count(m.user_id) FILTER (WHERE NOT m.left_out) >= 5 THEN count(a.user_id)::int END
  FROM organization_departments d
  LEFT JOIN m ON m.department_id = d.id
  LEFT JOIN a ON a.user_id = m.user_id
  WHERE d.organization_id = p_org_id
  GROUP BY d.id, d.name
  ORDER BY d.name;
END $function$;

CREATE OR REPLACE FUNCTION public.org_wellbeing_trend(p_org_id uuid, p_weeks integer DEFAULT 8)
 RETURNS TABLE(week_start date, active_members integer, check_ins integer, avg_mood numeric, avg_stress numeric, avg_sleep numeric, tools_completed integer)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  IF NOT public.org_license_current(p_org_id) THEN
    RAISE EXCEPTION 'licence ended' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (SELECT om.user_id FROM organization_members om WHERE om.organization_id = p_org_id
    AND NOT EXISTS (SELECT 1 FROM org_insights_opt_outs o WHERE o.user_id = om.user_id)),
  w AS (SELECT generate_series(date_trunc('week', now()) - ((LEAST(GREATEST(p_weeks,1),26) - 1) || ' weeks')::interval, date_trunc('week', now()), '1 week')::date AS ws),
  c AS (
    SELECT date_trunc('week', ci.created_at)::date ws, ci.user_id, ci.mood_int, ci.stress_int, ci.sleep_quality_int
    FROM check_ins ci JOIN m ON m.user_id = ci.user_id
    WHERE ci.created_at >= (SELECT min(ws) FROM w)
  ),
  t AS (
    SELECT date_trunc('week', te.completed_at)::date ws, te.user_id
    FROM user_tool_entries te JOIN m ON m.user_id = te.user_id
    WHERE te.completed_at >= (SELECT min(ws) FROM w)
  ),
  people AS (
    SELECT u.ws, count(DISTINCT u.user_id)::int n
    FROM (SELECT c.ws, c.user_id FROM c UNION SELECT t.ws, t.user_id FROM t) u GROUP BY u.ws
  ),
  done AS (SELECT t.ws, count(*)::int n FROM t GROUP BY t.ws)
  SELECT w.ws,
    COALESCE(max(people.n), 0)::int,
    count(c.user_id)::int,
    -- Privacy: averages hidden unless at least 5 different members contributed that week.
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.mood_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.stress_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.sleep_quality_int)::numeric, 1) END,
    COALESCE(max(done.n), 0)::int
  FROM w LEFT JOIN c ON c.ws = w.ws LEFT JOIN people ON people.ws = w.ws LEFT JOIN done ON done.ws = w.ws
  GROUP BY w.ws ORDER BY w.ws;
END $function$;

-- Should show 6.
SELECT count(*) AS should_be_6 FROM pg_proc
WHERE proname IN ('org_members_list', 'org_update_details', 'my_org_insights_choice')
   OR (proname IN ('org_department_wellbeing', 'org_team_activity', 'org_wellbeing_trend') AND prosrc LIKE '%org_insights_opt_outs%');
