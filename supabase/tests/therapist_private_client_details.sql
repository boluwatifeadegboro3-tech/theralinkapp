-- Read-only check for the live database after the private details move.
-- A false assertion raises division by zero.
WITH checks(name, passed) AS (
  SELECT 'no private writing is left where clients can read',
    NOT EXISTS (SELECT 1 FROM public.therapist_clients
      WHERE jsonb_typeof(settings) = 'object'
        AND settings ?| ARRAY['goals', 'milestones', 'observations', 'custom_label', 'lastPrepSummary'])
  UNION ALL
  SELECT 'row security is on', (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.therapist_client_private_details'::regclass)
  UNION ALL
  SELECT 'only the therapist policy exists',
    (SELECT count(*) = 1 AND bool_and(qual LIKE '%therapist_user_id%' AND qual NOT LIKE '%client_user_id%')
     FROM pg_policies WHERE schemaname = 'public' AND tablename = 'therapist_client_private_details')
  UNION ALL
  SELECT 'signed-out visitors have no access', NOT has_table_privilege('anon', 'public.therapist_client_private_details', 'SELECT')
  UNION ALL
  SELECT 'older apps are caught', (SELECT count(*) = 2 FROM pg_trigger
    WHERE tgrelid = 'public.therapist_clients'::regclass AND tgname LIKE 'zz_keep_private_client_details_apart%' AND tgenabled = 'O')
)
SELECT name, 1 / CASE WHEN passed THEN 1 ELSE 0 END AS passed FROM checks;
