-- Security hardening, third batch. Safe to run more than once.

-- 1. A banned or suspended administrator stops counting as an administrator everywhere.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/has_role'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
    AND (_role <> 'admin'::app_role OR NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = _user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))))
$function$;

-- 2. Being named on a circle only counts while the person still holds a staff role and is in good standing.
CREATE OR REPLACE FUNCTION public.is_circle_moderator(_circle_id uuid, _user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_circle_moderator'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.circles WHERE id = _circle_id AND moderator_user_id = _user_id)
    AND EXISTS (SELECT 1 FROM public.user_roles
                WHERE user_id = _user_id AND role IN ('moderator'::app_role, 'therapist'::app_role, 'admin'::app_role))
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = _user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now())))
$function$;

-- 3. The response date of a connection request is the real time of the response.
CREATE OR REPLACE FUNCTION public.keep_client_request_dates()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    NEW.expires_at := OLD.expires_at;
    NEW.created_at := OLD.created_at;
    IF NEW.responded_at IS DISTINCT FROM OLD.responded_at THEN
      NEW.responded_at := CASE
        WHEN NEW.status IS DISTINCT FROM OLD.status AND NEW.responded_at IS NOT NULL THEN now()
        ELSE OLD.responded_at END;
    END IF;
  END IF;
  RETURN NEW;
END $function$;

-- 4. Organisation insights stop when the organisation's licence has ended.
CREATE OR REPLACE FUNCTION public.org_license_current(p_org_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.organization_licenses l
    WHERE l.organization_id = p_org_id AND (l.expires_at IS NULL OR l.expires_at > now()));
$function$;
REVOKE ALL ON FUNCTION public.org_license_current(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.org_license_current(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.org_department_wellbeing(p_org_id uuid)
 RETURNS TABLE(department_id uuid, members integer, active_members integer, avg_mood numeric, avg_stress numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  IF NOT public.org_license_current(p_org_id) THEN
    RAISE EXCEPTION 'licence ended' USING ERRCODE = '42501';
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
END $function$;

CREATE OR REPLACE FUNCTION public.org_team_activity(p_org_id uuid, p_days integer DEFAULT 7)
 RETURNS TABLE(department_id uuid, name text, members integer, active integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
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
END $function$;

CREATE OR REPLACE FUNCTION public.org_wellbeing_trend(p_org_id uuid, p_weeks integer DEFAULT 8)
 RETURNS TABLE(week_start date, active_members integer, check_ins integer, avg_mood numeric, avg_stress numeric, avg_sleep numeric, tools_completed integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_org_admin(p_org_id, auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  IF NOT public.org_license_current(p_org_id) THEN
    RAISE EXCEPTION 'licence ended' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH m AS (SELECT user_id FROM organization_members WHERE organization_id = p_org_id),
  w AS (SELECT generate_series(date_trunc('week', now()) - ((LEAST(GREATEST(p_weeks,1),26) - 1) || ' weeks')::interval, date_trunc('week', now()), '1 week')::date AS ws),
  c AS (
    SELECT date_trunc('week', ci.created_at)::date ws, ci.user_id, ci.mood_int, ci.stress_int, ci.sleep_quality_int
    FROM check_ins ci JOIN m ON m.user_id = ci.user_id
    WHERE ci.created_at >= (SELECT min(ws) FROM w)
  ),
  t AS (
    SELECT date_trunc('week', te.completed_at)::date ws, count(*)::int n
    FROM user_tool_entries te JOIN m ON m.user_id = te.user_id
    WHERE te.completed_at >= (SELECT min(ws) FROM w) GROUP BY 1
  )
  SELECT w.ws,
    count(DISTINCT c.user_id)::int,
    count(c.user_id)::int,
    -- Privacy: averages hidden unless at least 5 different members contributed that week.
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.mood_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.stress_int)::numeric, 1) END,
    CASE WHEN count(DISTINCT c.user_id) >= 5 THEN round(avg(c.sleep_quality_int)::numeric, 1) END,
    COALESCE(max(t.n), 0)::int
  FROM w LEFT JOIN c ON c.ws = w.ws LEFT JOIN t ON t.ws = w.ws
  GROUP BY w.ws ORDER BY w.ws;
END $function$;

-- 5. A circle membership always belongs to the same person and the same circle.
CREATE OR REPLACE FUNCTION public.block_direct_self_activation()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'UPDATE' AND (NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.circle_id IS DISTINCT FROM OLD.circle_id) THEN
      RAISE EXCEPTION 'A circle membership cannot be moved to another person or circle' USING ERRCODE = '42501';
    END IF;
    IF NEW.status = 'active'::circle_member_status
       AND NEW.user_id = auth.uid()
       AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
      RAISE EXCEPTION 'Join a circle from the Circles page, not by editing your own membership' USING ERRCODE = '42501';
    END IF;
    IF TG_OP = 'INSERT' THEN
      NEW.joined_at := now();
    ELSE
      NEW.joined_at := OLD.joined_at;
    END IF;
  END IF;
  RETURN NEW;
END $function$;

-- 6. An invitation to a client lasts 14 days from when it was made; nobody can lengthen it.
CREATE OR REPLACE FUNCTION public.keep_client_invitation_dates()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.created_at := now();
      NEW.expires_at := now() + interval '14 days';
    ELSE
      NEW.created_at := OLD.created_at;
      NEW.expires_at := OLD.expires_at;
    END IF;
  END IF;
  RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS trg_client_invitation_keep_dates ON public.client_invitations;
CREATE TRIGGER trg_client_invitation_keep_dates
  BEFORE INSERT OR UPDATE ON public.client_invitations
  FOR EACH ROW EXECUTE FUNCTION public.keep_client_invitation_dates();

-- 7. Circle invitations: only an admin, or the moderator assigned to that circle (both covered by other policies).
DROP POLICY IF EXISTS "Admins and moderators can insert waitlist invites" ON public.circle_waitlist_invites;

-- 8. Reflection themes are the client's own; no screen shows them to a therapist.
DROP POLICY IF EXISTS "Therapists view connected client themes" ON public.check_in_themes;

-- 9. Moderators see the circles they run (other policy) and the ones they have logged sessions for, not every circle.
DROP POLICY IF EXISTS "Moderators can view all circles" ON public.circles;
DROP POLICY IF EXISTS "Moderators can view circles they held sessions for" ON public.circles;
CREATE POLICY "Moderators can view circles they held sessions for" ON public.circles
  FOR SELECT TO authenticated
  USING ((SELECT public.is_active_moderator((SELECT auth.uid())))
         AND id IN (SELECT ms.circle_id FROM public.moderator_sessions ms WHERE ms.therapist_user_id = (SELECT auth.uid())));

-- 10. A used invite code cannot bring back a connection that has ended.
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_relationship_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT t.therapist_user_id, t.used_by
    INTO v_therapist_id, v_used_by
  FROM public.therapist_invite_tokens t WHERE t.token = p_token FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;

  IF v_used_by IS NOT NULL THEN
    -- Already accepted by this person and still connected: nothing to do.
    IF v_used_by = auth.uid() AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = v_therapist_id AND tc.client_user_id = auth.uid() AND tc.status = 'active'
    ) THEN
      RETURN v_therapist_id;
    END IF;
    RAISE EXCEPTION 'Token already used';
  END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  -- Plan full: nothing connects and the code stays unused. NULL tells the app; the therapist is told (once a day).
  IF public._client_connection_blocked(v_therapist_id, auth.uid()) THEN
    PERFORM public._note_client_limit_attempt(v_therapist_id);
    RETURN NULL;
  END IF;

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by = auth.uid() WHERE token = p_token;

  INSERT INTO public.therapist_invite_tokens (therapist_user_id)
  VALUES (v_therapist_id);

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO v_relationship_id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (v_therapist_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', auth.uid(), 'therapist_client_id', v_relationship_id, 'legacy_token', p_token));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (auth.uid(), v_therapist_id, 'client', 'legacy_invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN v_therapist_id;
END;
$function$;

-- 11. An emailed invitation is only for the account that holds that email address.
CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _relationship_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = _uid;

  SELECT * INTO _inv FROM public.client_invitations WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  IF _inv.status <> 'pending' THEN RETURN jsonb_build_object('ok', false, 'error', _inv.status); END IF;
  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations SET status='expired', responded_at=COALESCE(responded_at, now()) WHERE id=_inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;
  IF _email IS NULL OR btrim(_email) = '' OR _inv.invited_email IS NULL
     OR lower(btrim(_inv.invited_email)) IS DISTINCT FROM lower(btrim(_email)) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;
  IF NOT public.is_verified_therapist(_inv.therapist_user_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inviter_not_verified_therapist');
  END IF;
  -- Plan full: nothing connects, the invitation stays open, the therapist is told (once a day).
  IF public._client_connection_blocked(_inv.therapist_user_id, _uid) THEN
    PERFORM public._note_client_limit_attempt(_inv.therapist_user_id);
    RETURN jsonb_build_object('ok', false, 'error', 'client_limit_reached');
  END IF;

  PERFORM public.ensure_own_profile();

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status='accepted', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', _uid, 'therapist_client_id', _relationship_id));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'therapist', 'invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', _inv.therapist_user_id, 'therapist_client_id', _relationship_id);
END;
$function$;
