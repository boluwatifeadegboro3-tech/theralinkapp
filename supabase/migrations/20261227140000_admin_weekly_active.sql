-- How many different people used Theralink in each of the last seven weeks,
-- oldest first, for the bars on the admin Today page. Counts only.
-- Uses the same rolling weeks and records as admin_founder_week, so the last
-- bar always equals the number shown above it.
-- Safe to run more than once.
CREATE OR REPLACE FUNCTION public.admin_weekly_active()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501';
  END IF;
  RETURN (
    WITH used AS (
      SELECT user_id, created_at FROM public.check_ins WHERE created_at >= now() - interval '49 days'
      UNION ALL
      SELECT user_id, created_at FROM public.user_tool_entries WHERE created_at >= now() - interval '49 days'
    )
    SELECT jsonb_agg(n ORDER BY back DESC) FROM (
      SELECT back, (
        SELECT count(DISTINCT user_id) FROM used
        WHERE created_at >= now() - (back + 1) * interval '7 days'
          AND (back = 0 OR created_at < now() - back * interval '7 days')
      ) AS n
      FROM generate_series(0, 6) AS back
    ) w
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_weekly_active() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_weekly_active() TO authenticated;

-- Should show 1.
SELECT count(*) AS should_be_1 FROM pg_proc WHERE proname = 'admin_weekly_active';
