-- Security fixes for selected scan findings. Every rule here is enforced by the
-- database, so it holds however the request is made.

-- 1. Session requests: a signed-in person can only answer a pending request.
--    A confirmed request can go back to pending only while no session was booked
--    for it (the app does this when asking for payment fails).
CREATE OR REPLACE FUNCTION public.guard_session_request_direct_updates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  NEW.therapist_client_id := OLD.therapist_client_id;
  NEW.requested_by := OLD.requested_by;
  NEW.proposed_time := OLD.proposed_time;
  NEW.client_note := OLD.client_note;
  NEW.created_at := OLD.created_at;
  NEW.rescheduled_from_id := OLD.rescheduled_from_id;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF OLD.status = 'pending' AND NEW.status IN ('confirmed', 'declined') THEN
      NULL;
    ELSIF OLD.status = 'confirmed' AND NEW.status = 'pending' AND NOT EXISTS (
      SELECT 1 FROM public.therapist_client_video_sessions v
      WHERE v.therapist_client_id = OLD.therapist_client_id
        AND v.scheduled_for = OLD.proposed_time
        AND v.status NOT IN ('cancelled', 'deleted')) THEN
      NULL;
    ELSE
      RAISE EXCEPTION 'request_already_handled' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END $function$;

DROP TRIGGER IF EXISTS guard_direct_updates ON public.session_requests;
CREATE TRIGGER guard_direct_updates BEFORE UPDATE ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.guard_session_request_direct_updates();

-- 2. Video sessions: a cancelled or deleted session cannot be reopened directly.
CREATE OR REPLACE FUNCTION public.guard_video_session_direct_updates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE v_status text;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  IF OLD.status IN ('cancelled', 'deleted') AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'session_already_closed' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM public.therapist_clients tc
             WHERE tc.id = OLD.therapist_client_id AND tc.therapist_user_id = auth.uid()) THEN
    NEW.calendar_event_id := OLD.calendar_event_id;
    NEW.therapist_client_id := OLD.therapist_client_id;
    RETURN NEW;
  END IF;
  v_status := NEW.status;
  NEW := OLD;
  NEW.status := v_status;
  RETURN NEW;
END $function$;

-- 3. Circle members: moderators no longer see removed members through the general rule.
ALTER POLICY "Users can view circle members" ON public.circle_members
  USING (
    ((select auth.uid()) = user_id)
    OR (status = 'active'::circle_member_status AND public.user_is_active_member_of_circle((select auth.uid()), circle_id))
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
    OR (status <> 'removed'::circle_member_status AND (select public.is_active_moderator((select auth.uid()))))
  );

-- 4. Connection requests are only created by the server function, never inserted directly.
REVOKE INSERT ON public.client_requests FROM anon, authenticated;

-- 5. Intake forms: the people on a form cannot be changed after it is saved.
CREATE OR REPLACE FUNCTION public.keep_intake_form_people()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated')
     AND (NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id
          OR NEW.client_user_id IS DISTINCT FROM OLD.client_user_id) THEN
    RAISE EXCEPTION 'An intake form cannot be moved to another person' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $function$;

DROP TRIGGER IF EXISTS trg_keep_intake_form_people ON public.client_intake_forms;
CREATE TRIGGER trg_keep_intake_form_people BEFORE UPDATE ON public.client_intake_forms
  FOR EACH ROW EXECUTE FUNCTION public.keep_intake_form_people();

-- 6. Invitations: the invited account must be the one that owns the invited email.
CREATE OR REPLACE FUNCTION public.bind_invited_user_to_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.invited_user_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM auth.users u
    WHERE u.id = NEW.invited_user_id
      AND lower(u.email) = lower(trim(NEW.invited_email))) THEN
    NEW.invited_user_id := NULL;
  END IF;
  RETURN NEW;
END $function$;
REVOKE EXECUTE ON FUNCTION public.bind_invited_user_to_email() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_client_invitation_bind_user ON public.client_invitations;
CREATE TRIGGER trg_client_invitation_bind_user
  BEFORE INSERT OR UPDATE OF invited_user_id, invited_email ON public.client_invitations
  FOR EACH ROW EXECUTE FUNCTION public.bind_invited_user_to_email();

-- 7. Safety alerts: what the client sent can never be rewritten, and a review is
--    recorded once, by the person who did it, at the time they did it.
CREATE OR REPLACE FUNCTION public.enforce_safeguarding_alerts_immutable_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id
     OR NEW.client_user_id IS DISTINCT FROM OLD.client_user_id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Cannot reassign safeguarding alert ownership';
  END IF;
  IF NEW.source IS DISTINCT FROM OLD.source OR NEW.note IS DISTINCT FROM OLD.note THEN
    RAISE EXCEPTION 'A safeguarding alert cannot be rewritten' USING ERRCODE = '42501';
  END IF;
  IF NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at OR NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by THEN
    IF OLD.reviewed_at IS NOT NULL THEN
      RAISE EXCEPTION 'This safeguarding alert was already reviewed' USING ERRCODE = '42501';
    END IF;
    NEW.reviewed_at := now();
    NEW.reviewed_by := auth.uid();
  END IF;
  RETURN NEW;
END;
$function$;

-- 8. A suspended or banned therapist no longer counts as a verified therapist.
CREATE OR REPLACE FUNCTION public.is_verified_therapist(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _uid
      AND role IN ('therapist'::app_role, 'admin'::app_role)
  ) AND NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = _uid
      AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))
  );
$function$;

-- 9. The founder dashboard answers only the founder's own admin account.
CREATE OR REPLACE FUNCTION public.is_founder()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT coalesce(
    auth.uid() = 'c0891ece-e3ff-4ae9-80ba-9f3f557f6476'::uuid
    AND public.has_role(auth.uid(), 'admin'::app_role)
    AND EXISTS (SELECT 1 FROM auth.users u
                WHERE u.id = auth.uid() AND lower(u.email) = 'boluwatifeadegboro3@gmail.com'),
    false);
$function$;
REVOKE EXECUTE ON FUNCTION public.is_founder() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_founder() TO authenticated, service_role;

-- 10. Checking whether an invited email already has an account now needs the
--     invitation link itself; the open email check is closed.
CREATE OR REPLACE FUNCTION public.invitation_has_account(_token text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT length(coalesce(_token, '')) >= 8 AND EXISTS (
    SELECT 1 FROM public.client_invitations ci
    JOIN auth.users u ON lower(u.email) = lower(ci.invited_email)
    WHERE ci.token = _token);
$function$;
REVOKE EXECUTE ON FUNCTION public.invitation_has_account(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.invitation_has_account(text) TO anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.account_exists_for_email(text) FROM PUBLIC, anon, authenticated;

-- 11. Existing functions get one added check each; their bodies stay as they are.
DO $do$
DECLARE
  v_admin constant text := 'IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), ''admin''::app_role) THEN';
  v_mod constant text := 'IF NOT (public.has_role(auth.uid(), ''moderator''::app_role) OR public.has_role(auth.uid(), ''admin''::app_role)) THEN';
  v_changes constant text[][] := ARRAY[
    ['founder_dashboard_data', v_admin, 'IF auth.uid() IS NULL OR NOT public.is_founder() THEN'],
    ['founder_activity_feed', v_admin, 'IF auth.uid() IS NULL OR NOT public.is_founder() THEN'],
    ['founder_recent_signups', v_admin, 'IF auth.uid() IS NULL OR NOT public.is_founder() THEN'],
    ['founder_signup_journeys', v_admin, 'IF auth.uid() IS NULL OR NOT public.is_founder() THEN'],
    ['get_moderator_risk_flags', v_mod, 'IF NOT public.account_in_good_standing() OR NOT (public.has_role(auth.uid(), ''moderator''::app_role) OR public.has_role(auth.uid(), ''admin''::app_role)) THEN'],
    ['moderator_resolve_risk_flag', v_mod, 'IF NOT public.account_in_good_standing() OR NOT (public.has_role(auth.uid(), ''moderator''::app_role) OR public.has_role(auth.uid(), ''admin''::app_role)) THEN'],
    ['promote_circle_waitlist_member', 'IF v_caller IS NULL THEN', 'IF v_caller IS NULL OR NOT public.account_in_good_standing() THEN'],
    ['accept_client_therapist_invite', 'IF NOT is_verified_therapist(_uid) THEN', 'IF NOT public.account_in_good_standing() THEN RETURN jsonb_build_object(''ok'',false,''error'',''account_suspended''); END IF;' || chr(10) || ' IF NOT is_verified_therapist(_uid) THEN']
  ];
  i int;
  v_oid oid;
  v_def text;
  v_new text;
BEGIN
  FOR i IN 1 .. array_length(v_changes, 1) LOOP
    SELECT p.oid INTO STRICT v_oid FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = v_changes[i][1];
    v_def := pg_get_functiondef(v_oid);
    IF position(v_changes[i][3] in v_def) > 0 THEN CONTINUE; END IF;
    v_new := replace(v_def, v_changes[i][2], v_changes[i][3]);
    IF v_new = v_def THEN
      RAISE EXCEPTION 'Could not add the check to %', v_changes[i][1];
    END IF;
    EXECUTE v_new;
  END LOOP;
END $do$;

REVOKE EXECUTE ON FUNCTION public.get_moderator_risk_flags() FROM PUBLIC, anon;
