-- Security fixes chosen by the owner on 2 January 2027.
-- Safe to run more than once.

-- 1. Badges were removed from the app; nobody may award themselves one.
REVOKE EXECUTE ON FUNCTION public.grant_achievement(uuid) FROM PUBLIC, anon, authenticated;

-- 2. A paused or closed account no longer counts as an active circle member.
CREATE OR REPLACE FUNCTION public.user_is_active_member_of_circle(_user_id uuid, _circle_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/user_is_active_member_of_circle'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.circle_members
      WHERE user_id = _user_id AND circle_id = _circle_id AND status = 'active')
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = _user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now())))
$function$;

-- 3. A paused or closed organisation admin no longer counts as one.
CREATE OR REPLACE FUNCTION public.is_org_admin(check_org_id uuid, check_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_org_admin'
          OR coalesce(auth.role(), '') = 'service_role'
          OR check_user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_id = check_org_id AND user_id = check_user_id AND role = 'admin')
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = check_user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now())))
$function$;

-- 4. Only someone who is a moderator or admin today, in good standing, may ask.
CREATE OR REPLACE FUNCTION public.moderator_can_view_profile(_moderator_id uuid, _profile_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT _moderator_id = auth.uid()
    AND (public.is_active_moderator(_moderator_id) OR public.has_role(_moderator_id, 'admin'::app_role))
    AND EXISTS (
      SELECT 1 FROM public.circles c
      INNER JOIN public.circle_members cm ON cm.circle_id = c.id
      WHERE c.moderator_user_id = _moderator_id
        AND cm.user_id = _profile_id
        AND cm.status = 'active')
$function$;

-- 5. A paused or closed moderator cannot give warnings.
CREATE OR REPLACE FUNCTION public.moderator_add_strike(p_user_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_count integer;
BEGIN
  IF auth.uid() IS NULL
     OR NOT public.account_in_good_standing()
     OR (NOT public.has_role(auth.uid(), 'moderator') AND NOT public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.profiles
     SET strikes_count = COALESCE(strikes_count, 0) + 1
   WHERE id = p_user_id
  RETURNING strikes_count INTO v_count;

  IF v_count IS NULL THEN RAISE EXCEPTION 'user_not_found'; END IF;

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('profiles', 'moderator_add_strike', p_user_id, auth.uid(), jsonb_build_object('strikes_count', v_count));

  RETURN v_count;
END;
$function$;

-- 6. A paused or closed therapist cannot import clients.
CREATE OR REPLACE FUNCTION public.import_external_clients(_rows jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _row jsonb;
  _name text; _email text; _phone text; _notes text;
  _ext_id uuid;
  _created int := 0; _skipped int := 0; _over int := 0;
  _created_clients jsonb := '[]'::jsonb;
BEGIN
  IF _uid IS NULL OR NOT (public.has_role(_uid,'therapist') OR public.has_role(_uid,'admin')) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT public.account_in_good_standing() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(_rows) <> 'array' OR jsonb_array_length(_rows) > 500 THEN
    RAISE EXCEPTION 'too_many_rows';
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = _uid FOR UPDATE;
  FOR _row IN SELECT * FROM jsonb_array_elements(_rows) LOOP
    _name := left(btrim(coalesce(_row->>'name','')), 120);
    _email := nullif(lower(left(btrim(coalesce(_row->>'email','')), 254)), '');
    _phone := nullif(left(btrim(coalesce(_row->>'phone','')), 40), '');
    _notes := nullif(left(btrim(coalesce(_row->>'notes','')), 2000), '');
    IF _name = '' OR (_email IS NOT NULL AND _email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$') THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.external_clients e
      WHERE e.therapist_user_id = _uid
        AND ((_email IS NOT NULL AND lower(e.email) = _email)
          OR (_email IS NULL AND e.email IS NULL AND lower(e.display_name) = lower(_name)))
    ) THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    IF NOT public.therapist_has_client_capacity(_uid) THEN
      _over := _over + 1; CONTINUE;
    END IF;
    INSERT INTO public.external_clients (therapist_user_id, display_name, email, phone, notes)
    VALUES (_uid, _name, _email, _phone, _notes) RETURNING id INTO _ext_id;
    INSERT INTO public.therapist_clients (therapist_user_id, external_client_id, status, connected_at)
    VALUES (_uid, _ext_id, 'active', now());
    _created := _created + 1;
    _created_clients := _created_clients || jsonb_build_array(jsonb_build_object('externalClientId', _ext_id, 'name', _name, 'email', _email));
  END LOOP;
  RETURN jsonb_build_object('created', _created, 'skipped', _skipped, 'overLimit', _over, 'createdClients', _created_clients);
END $function$;

-- 7. A closed safety flag keeps who closed it and when.
CREATE OR REPLACE FUNCTION public.therapist_resolve_risk_flag(p_flag_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.risk_flags rf
     SET resolved = true, resolved_by = auth.uid(), resolved_at = now()
   WHERE rf.id = p_flag_id
     AND rf.resolved IS NOT TRUE
     AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                 WHERE tc.therapist_user_id = auth.uid()
                   AND tc.client_user_id = rf.user_id
                   AND tc.status = 'active');
  IF FOUND THEN RETURN; END IF;
  -- Already closed: nothing to change, and nothing is overwritten.
  IF EXISTS (SELECT 1 FROM public.risk_flags rf
             WHERE rf.id = p_flag_id AND rf.resolved IS TRUE
               AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                           WHERE tc.therapist_user_id = auth.uid()
                             AND tc.client_user_id = rf.user_id
                             AND tc.status = 'active')) THEN
    RETURN;
  END IF;
  RAISE EXCEPTION 'flag_not_found';
END;
$function$;

-- 8. An invitation's date is always the moment it was made.
CREATE OR REPLACE FUNCTION public.stamp_client_therapist_invite_created_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    NEW.created_at := now();
  END IF;
  RETURN NEW;
END;
$function$;
DROP TRIGGER IF EXISTS stamp_client_therapist_invite_created_at ON public.client_therapist_invites;
CREATE TRIGGER stamp_client_therapist_invite_created_at
  BEFORE INSERT ON public.client_therapist_invites
  FOR EACH ROW EXECUTE FUNCTION public.stamp_client_therapist_invite_created_at();

-- 9. A safety alert can only go to the person's own therapist.
CREATE OR REPLACE FUNCTION public.is_my_active_therapist(_therapist uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.client_user_id = auth.uid()
      AND tc.therapist_user_id = _therapist
      AND tc.status = 'active')
$function$;
REVOKE EXECUTE ON FUNCTION public.is_my_active_therapist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_my_active_therapist(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Clients create their own alerts" ON public.safeguarding_alerts;
CREATE POLICY "Clients create their own alerts" ON public.safeguarding_alerts
  FOR INSERT TO authenticated
  WITH CHECK (
    client_user_id = (SELECT auth.uid())
    AND reviewed_at IS NULL
    AND reviewed_by IS NULL
    AND public.is_my_active_therapist(therapist_user_id));

-- 10. The therapist is told about a new public session request by the
-- database itself, so the sending function no longer answers the public.
-- The key below is the public one that already ships in the app.
CREATE OR REPLACE FUNCTION public.notify_public_session_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
declare k text := 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndraGR0YXhoYnNmdXd2eW9mZXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3ODA3MjMsImV4cCI6MjA4MjM1NjcyM30.q7cXDIcqnd9SB34VZ8J2z6ZvOT32GcGtzAzR42Qn1fk';
begin
  perform net.http_post(timeout_milliseconds := 60000, url := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/notify-therapist-session-request',
    headers := jsonb_build_object('Content-Type','application/json','apikey',k,'Authorization','Bearer '||k,'x-scheduler-token',(SELECT token FROM private.scheduler_token LIMIT 1)),
    body := jsonb_build_object('requestId', NEW.id));
  return null;
exception when others then return null;
end $function$;
REVOKE EXECUTE ON FUNCTION public.notify_public_session_request() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS notify_public_session_request ON public.public_session_requests;
CREATE TRIGGER notify_public_session_request
  AFTER INSERT ON public.public_session_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_public_session_request();
