-- Read-only check for the live database. A false assertion raises division by zero.
WITH checks(name, passed) AS (
  SELECT 'clients cannot open a therapist concern',
    (SELECT count(*) = 1 AND bool_and(qual LIKE '%Therapist-reported concern:%') FROM pg_policies
     WHERE schemaname = 'public' AND tablename = 'risk_flags' AND policyname = 'Users can view own risk flags')
  UNION ALL
  SELECT 'the home screen and circles ignore a therapist concern',
    pg_get_functiondef('public.get_dashboard_data(uuid)'::regprocedure) LIKE '%Therapist-reported concern:%'
    AND pg_get_functiondef('public.has_active_risk_flag(uuid)'::regprocedure) LIKE '%Therapist-reported concern:%'
  UNION ALL
  SELECT 'therapists can close a flag', has_function_privilege('authenticated', 'public.therapist_resolve_risk_flag(uuid)', 'EXECUTE')
    AND NOT has_function_privilege('anon', 'public.therapist_resolve_risk_flag(uuid)', 'EXECUTE')
  UNION ALL
  SELECT 'one alert per flag', (SELECT count(*) = 1 FROM pg_trigger t JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE t.tgrelid = 'public.risk_flags'::regclass AND p.proname = 'notify_therapist_of_risk_flag')
  UNION ALL
  SELECT 'staff cannot open assessments or intake answers', NOT EXISTS (SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('clinical_assessments', 'client_intake_forms') AND qual LIKE '%admin%')
)
SELECT name, 1 / CASE WHEN passed THEN 1 ELSE 0 END AS passed FROM checks;
