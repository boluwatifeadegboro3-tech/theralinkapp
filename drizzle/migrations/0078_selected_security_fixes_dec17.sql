-- 1. Helper checks: a direct API call may only ask about the caller's own account.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/has_role'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$function$;

CREATE OR REPLACE FUNCTION public.is_active_moderator(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_active_moderator'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND public.has_role(_user_id, 'moderator'::app_role)
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = _user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))
    )
$function$;

CREATE OR REPLACE FUNCTION public.is_circle_moderator(_circle_id uuid, _user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_circle_moderator'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.circles WHERE id = _circle_id AND moderator_user_id = _user_id)
$function$;

CREATE OR REPLACE FUNCTION public.is_assigned_circle_moderator(p_circle_id uuid, p_user_id uuid)
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF coalesce(current_setting('request.path', true), '') LIKE '%/rpc/is_assigned_circle_moderator'
     AND coalesce(auth.role(), '') <> 'service_role'
     AND p_user_id IS DISTINCT FROM auth.uid() THEN
    RETURN false;
  END IF;
  RETURN EXISTS (
      SELECT 1 FROM circle_moderator_assignments
      WHERE circle_id = p_circle_id AND therapist_user_id = p_user_id AND status = 'active')
    AND EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = p_user_id AND role IN ('moderator'::app_role, 'therapist'::app_role, 'admin'::app_role))
    AND NOT EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = p_user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now())));
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_active_circle_member(_user_id uuid, _circle_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_active_circle_member'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.circle_members
      WHERE user_id = _user_id AND circle_id = _circle_id
        AND (status = 'active' OR status = 'observer'))
$function$;

CREATE OR REPLACE FUNCTION public.user_is_active_member_of_circle(_user_id uuid, _circle_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/user_is_active_member_of_circle'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.circle_members
      WHERE user_id = _user_id AND circle_id = _circle_id AND status = 'active')
$function$;

CREATE OR REPLACE FUNCTION public.is_org_admin(check_org_id uuid, check_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/is_org_admin'
          OR coalesce(auth.role(), '') = 'service_role'
          OR check_user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.organization_members
      WHERE organization_id = check_org_id AND user_id = check_user_id AND role = 'admin')
$function$;

CREATE OR REPLACE FUNCTION public.has_active_risk_flag(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/has_active_risk_flag'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.risk_flags WHERE user_id = _user_id AND resolved = FALSE)
$function$;

CREATE OR REPLACE FUNCTION public.can_view_profile_email(_viewer_id uuid, _profile_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (coalesce(current_setting('request.path', true), '') NOT LIKE '%/rpc/can_view_profile_email'
          OR coalesce(auth.role(), '') = 'service_role'
          OR _viewer_id = auth.uid())
    AND (_viewer_id = _profile_id OR public.has_role(_viewer_id, 'admin'::app_role))
$function$;

-- 2. Suspended moderators lose moderator-only reads.
CREATE OR REPLACE FUNCTION public.get_profile_for_moderator(p_moderator_id uuid, p_user_id uuid)
 RETURNS TABLE(id uuid, nickname text, strikes_count integer, created_at timestamp with time zone)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_moderator_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  IF NOT (public.is_active_moderator(auth.uid())
       OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Unauthorized: Moderator role required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT p.id, p.nickname, p.strikes_count, p.created_at
  FROM public.profiles p WHERE p.id = p_user_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_users_with_strikes()
 RETURNS TABLE(id uuid, nickname text, strikes_count integer)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (public.is_active_moderator(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Unauthorized: Moderator role required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT p.id, p.nickname, p.strikes_count
  FROM profiles p WHERE p.strikes_count > 0
  ORDER BY p.strikes_count DESC;
END;
$function$;

-- 3. Circles: no self-invites, no self-activated seats, suspended moderators cannot invite.
ALTER POLICY "Admins and moderators can insert waitlist invites" ON public.circle_waitlist_invites
  TO authenticated
  WITH CHECK ((has_role(auth.uid(), 'admin'::app_role) OR is_active_moderator(auth.uid()))
              AND user_id <> auth.uid());

ALTER POLICY "Moderators can manage assigned waitlist invites" ON public.circle_waitlist_invites
  WITH CHECK ((SELECT is_active_moderator((SELECT auth.uid())))
              AND is_assigned_circle_moderator(circle_id, (SELECT auth.uid()))
              AND user_id <> (SELECT auth.uid()));

ALTER POLICY "Moderators can manage assigned circle members" ON public.circle_members
  WITH CHECK ((SELECT is_active_moderator((SELECT auth.uid())))
              AND is_assigned_circle_moderator(circle_id, (SELECT auth.uid()))
              AND (user_id <> (SELECT auth.uid()) OR status = 'observer'::circle_member_status));

ALTER POLICY "Users can join circles" ON public.circle_members
  WITH CHECK (auth.uid() = user_id
              AND (status = 'waitlist'::circle_member_status
                   OR has_role(auth.uid(), 'admin'::app_role)
                   OR (status = 'observer'::circle_member_status AND is_active_moderator(auth.uid()))));

-- 4. Admins cannot act on their own account.
ALTER POLICY "Admins can manage all roles" ON public.user_roles
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND user_id <> auth.uid());

ALTER POLICY "Admins can manage all subscriptions" ON public.therapist_subscriptions
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND therapist_id <> auth.uid());

ALTER POLICY "Admins can manage all assignments" ON public.circle_moderator_assignments
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND therapist_user_id <> auth.uid());

CREATE OR REPLACE FUNCTION public.admin_set_user_role(p_user_id uuid, p_role app_role)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change your own role. Ask another admin.' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role <> p_role;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, p_role) ON CONFLICT (user_id, role) DO NOTHING;
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('user_roles', 'SET_ROLE', p_user_id, auth.uid(), jsonb_build_object('role', p_role));
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_set_pilot_access(p_therapist_id uuid, p_ends_at timestamp with time zone, p_tier text DEFAULT 'pro'::text, p_note text DEFAULT NULL::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_has_stripe boolean;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can change pilot access' USING ERRCODE = '42501';
  END IF;
  IF p_therapist_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change pilot access on your own account. Ask another admin.' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_therapist_id AND role = 'therapist') THEN
    RAISE EXCEPTION 'That account is not a therapist';
  END IF;

  IF p_ends_at IS NULL OR p_ends_at <= now() THEN
    DELETE FROM public.therapist_pilot_grants WHERE therapist_id = p_therapist_id;
    SELECT stripe_subscription_id IS NOT NULL INTO v_has_stripe
      FROM public.therapist_subscriptions WHERE therapist_id = p_therapist_id;
    IF NOT COALESCE(v_has_stripe, false) THEN
      INSERT INTO public.therapist_subscriptions (therapist_id, tier, client_limit, status)
      VALUES (p_therapist_id, 'free', 3, 'active')
      ON CONFLICT (therapist_id) DO UPDATE SET tier = 'free', client_limit = 3, status = 'active';
    END IF;
  ELSE
    IF p_tier NOT IN ('starter', 'pro') THEN
      RAISE EXCEPTION 'Pilot plan must be starter or pro';
    END IF;
    INSERT INTO public.therapist_pilot_grants (therapist_id, tier, ends_at, note, granted_by)
    VALUES (p_therapist_id, p_tier, p_ends_at, p_note, auth.uid())
    ON CONFLICT (therapist_id) DO UPDATE
      SET tier = EXCLUDED.tier, ends_at = EXCLUDED.ends_at, note = EXCLUDED.note,
          granted_by = EXCLUDED.granted_by, updated_at = now();
    INSERT INTO public.therapist_subscriptions (therapist_id, tier, client_limit, status)
    VALUES (p_therapist_id, p_tier, CASE WHEN p_tier = 'pro' THEN 999999 ELSE 10 END, 'active')
    ON CONFLICT (therapist_id) DO UPDATE
      SET tier = EXCLUDED.tier, client_limit = EXCLUDED.client_limit, status = 'active';
  END IF;

  PERFORM public.enforce_therapist_billing_lock(p_therapist_id);
END;
$function$;

-- 5. Connection requests keep the people they were made for.
CREATE OR REPLACE FUNCTION public.enforce_client_request_parties_immutable()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.client_user_id IS DISTINCT FROM OLD.client_user_id
     OR NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id THEN
    RAISE EXCEPTION 'A connection request cannot be moved to another person' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_client_request_parties_immutable ON public.client_requests;
CREATE TRIGGER trg_client_request_parties_immutable
  BEFORE UPDATE ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_client_request_parties_immutable();

-- 6. Only the person themselves can link an imported record to their account.
CREATE OR REPLACE FUNCTION public.convert_external_to_internal(p_external_client_id uuid, p_user_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_external_email text;
  v_target_email text;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  SELECT ec.therapist_user_id, ec.email INTO v_therapist_id, v_external_email
  FROM external_clients ec WHERE ec.id = p_external_client_id;
  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'External client not found'; END IF;

  SELECT email INTO v_target_email FROM auth.users
   WHERE id = p_user_id AND email_confirmed_at IS NOT NULL;
  IF v_external_email IS NULL OR v_target_email IS NULL
     OR lower(btrim(v_external_email)) <> lower(btrim(v_target_email)) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF EXISTS (SELECT 1 FROM therapist_clients WHERE therapist_user_id = v_therapist_id
             AND client_user_id = p_user_id AND status = 'active') THEN
    DELETE FROM therapist_clients WHERE external_client_id = p_external_client_id;
    DELETE FROM external_clients WHERE id = p_external_client_id;
    RETURN;
  END IF;

  UPDATE therapist_clients SET client_user_id = p_user_id, external_client_id = NULL, connected_at = now()
  WHERE external_client_id = p_external_client_id AND therapist_user_id = v_therapist_id;
  DELETE FROM external_clients WHERE id = p_external_client_id;
END;
$function$;

-- 7. A client cannot create an invitation that already looks accepted.
ALTER POLICY "Clients can create their own therapist invites" ON public.client_therapist_invites
  WITH CHECK (auth.uid() = client_user_id
              AND status IN ('pending', 'sent')
              AND accepted_by_user_id IS NULL
              AND accepted_at IS NULL);

-- 8. Insight dates cannot be changed by their owner.
CREATE OR REPLACE FUNCTION public.keep_ai_insight_origin()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.created_at := OLD.created_at;
    NEW.user_id := OLD.user_id;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_keep_ai_insight_origin ON public.ai_insights;
CREATE TRIGGER trg_keep_ai_insight_origin
  BEFORE UPDATE ON public.ai_insights
  FOR EACH ROW EXECUTE FUNCTION public.keep_ai_insight_origin();

-- 9. Thera chats: two-step verification when enabled, and no writing while suspended.
DROP POLICY IF EXISTS "Two-step verification required when enabled" ON public.chat_conversations;
CREATE POLICY "Two-step verification required when enabled" ON public.chat_conversations
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT session_meets_two_step())) WITH CHECK ((SELECT session_meets_two_step()));

DROP POLICY IF EXISTS "Two-step verification required when enabled" ON public.chat_messages;
CREATE POLICY "Two-step verification required when enabled" ON public.chat_messages
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT session_meets_two_step())) WITH CHECK ((SELECT session_meets_two_step()));

DROP POLICY IF EXISTS "Suspended accounts cannot start chats" ON public.chat_conversations;
CREATE POLICY "Suspended accounts cannot start chats" ON public.chat_conversations
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))));

DROP POLICY IF EXISTS "Suspended accounts cannot send chat messages" ON public.chat_messages;
CREATE POLICY "Suspended accounts cannot send chat messages" ON public.chat_messages
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))));