-- What a therapist writes in "Flag a concern" stays away from the client.
--
-- risk_flags has no source column; a therapist's own concern is told apart by
-- the fixed prefix that flag-client-concern writes ("Therapist-reported
-- concern: "). Until now the client's account could read those rows, and the
-- flag showed a warning on the client's home screen and paused joining
-- circles, although the therapist is told the client is not informed.
-- Automatic flags from the client's own words keep working exactly as before.
--
-- Safe to run more than once.

-- 1. Clients read only the flags raised by their own words.
DROP POLICY IF EXISTS "Users can view own risk flags" ON public.risk_flags;
CREATE POLICY "Users can view own risk flags" ON public.risk_flags
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id AND reason NOT LIKE 'Therapist-reported concern:%');

-- 2. The two functions that answer "is there a flag?" for a client skip them too.
CREATE OR REPLACE FUNCTION public.has_active_risk_flag(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/has_active_risk_flag'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.risk_flags WHERE user_id = _user_id AND resolved = FALSE
                AND reason NOT LIKE 'Therapist-reported concern:%')
$function$;

-- Change only the flag line of the dashboard function, whatever else the live
-- version holds.
DO $patch$
DECLARE
  v_def text := pg_get_functiondef('public.get_dashboard_data(uuid)'::regprocedure);
  v_new text;
BEGIN
  IF v_def LIKE '%Therapist-reported concern:%' THEN RETURN; END IF;
  v_new := regexp_replace(v_def,
    '(FROM\s+(?:public\.)?risk_flags\s+WHERE\s+user_id\s*=\s*p_user_id\s+AND\s+resolved\s*=\s*false)',
    '\1 AND reason NOT LIKE ''Therapist-reported concern:%''', 'i');
  IF v_new = v_def THEN
    RAISE EXCEPTION 'get_dashboard_data looks different from expected; nothing was changed';
  END IF;
  EXECUTE v_new;
END
$patch$;

-- 3. "Reviewed" in the therapist console. Therapists have no UPDATE policy on
-- risk_flags, so the direct update changed no rows and the flag came back.
CREATE OR REPLACE FUNCTION public.therapist_resolve_risk_flag(p_flag_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.risk_flags rf
     SET resolved = true, resolved_by = auth.uid(), resolved_at = now()
   WHERE rf.id = p_flag_id
     AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                 WHERE tc.therapist_user_id = auth.uid()
                   AND tc.client_user_id = rf.user_id
                   AND tc.status = 'active');
  IF NOT FOUND THEN RAISE EXCEPTION 'flag_not_found'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.therapist_resolve_risk_flag(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_resolve_risk_flag(uuid) TO authenticated;

-- 4. Two triggers sent the therapist the same alert twice. Keep one.
DO $dedupe$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'public.risk_flags'::regclass
             AND tgname = 'trg_notify_therapist_of_risk_flag') THEN
    DROP TRIGGER IF EXISTS on_risk_flag_created ON public.risk_flags;
  END IF;
END
$dedupe$;

-- 5. No admin screen reads assessments or intake answers, and this access left no record.
-- admin_view_user_checkins stays: it asks for a reason and logs every use.
DROP POLICY IF EXISTS "Admins can view all assessments" ON public.clinical_assessments;
DROP POLICY IF EXISTS "Admins can view all intake forms" ON public.client_intake_forms;
