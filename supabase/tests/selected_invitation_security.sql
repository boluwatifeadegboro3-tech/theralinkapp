-- Read-only regressions. A false assertion raises division by zero.
WITH checks(name, passed) AS (
 SELECT 'public requests start new and unreviewed',
   with_check LIKE '%status = ''new''%' AND with_check LIKE '%responded_at IS NULL%' AND with_check LIKE '%decline_reason IS NULL%'
 FROM pg_policies WHERE schemaname='public' AND tablename='public_session_requests' AND cmd='INSERT'
 UNION ALL
 SELECT 'waitlist offers expire', pg_get_functiondef('public.promote_own_circle_membership(uuid)'::regprocedure) LIKE '%expires_at>now()%'
 UNION ALL
 SELECT 'waitlist capacity serialized', pg_get_functiondef('public.promote_own_circle_membership(uuid)'::regprocedure) LIKE '%FOR UPDATE%' AND pg_get_functiondef('public.promote_own_circle_membership(uuid)'::regprocedure) LIKE '%v_active_count>=v_max_size%'
 UNION ALL
 SELECT 'all new active connections enforce capacity', EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.therapist_clients'::regclass AND tgname='enforce_active_client_capacity' AND tgenabled='O')
 UNION ALL
 SELECT 'capacity helper defaults to three', pg_get_functiondef('public.therapist_has_client_capacity(uuid)'::regprocedure) LIKE '%v_limit := 3%'
 UNION ALL
 SELECT 'existing connections remain unchanged', pg_get_functiondef('public.enforce_active_client_capacity()'::regprocedure) LIKE '%OLD.status=''active''%'
 UNION ALL
 SELECT 'approval survives excess waiting invitations', pg_get_functiondef('public.connect_held_client_invites()'::regprocedure) LIKE '%EXCEPTION WHEN check_violation%' AND pg_get_functiondef('public.connect_held_client_invites()'::regprocedure) LIKE '%Client limit reached.%'
 UNION ALL
 SELECT 'published courses remain readable', EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='modules' AND cmd='SELECT' AND qual LIKE '%published%')
)
SELECT name, 1 / CASE WHEN passed THEN 1 ELSE 0 END AS passed FROM checks;