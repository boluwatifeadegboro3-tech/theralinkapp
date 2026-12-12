-- 1. Therapists cannot self-activate a connection through a direct table update.
-- SECURITY INVOKER so current_user tells a direct API update ('authenticated')
-- apart from the trusted SECURITY DEFINER connection functions.
CREATE OR REPLACE FUNCTION public.enforce_therapist_clients_therapist_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() = OLD.therapist_user_id AND auth.uid() <> OLD.client_user_id THEN
    IF NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id
       OR NEW.client_user_id IS DISTINCT FROM OLD.client_user_id
       OR NEW.is_demo IS DISTINCT FROM OLD.is_demo
       OR NEW.external_client_id IS DISTINCT FROM OLD.external_client_id
       OR NEW.invited_at IS DISTINCT FROM OLD.invited_at
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Therapists cannot change the identity of a client connection' USING ERRCODE = '42501';
    END IF;
    IF current_user IN ('authenticated', 'anon')
       AND NEW.status = 'active' AND OLD.status IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'A connection becomes active only when the client accepts' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END; $function$;

-- 2. Declining needs a matching email; accounts without one are refused.
CREATE OR REPLACE FUNCTION public.decline_client_invitation(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _client_name text;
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
     OR lower(_inv.invited_email) <> lower(_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.client_invitations
     SET status='declined', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client') INTO _client_name
  FROM public.profiles WHERE id=_uid;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_declined_invite', 'Invitation declined',
      COALESCE(_client_name, 'A client') || ' declined your invitation.',
      '/therapist?tab=clients',
      jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid));
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    DELETE FROM public.notifications
     WHERE user_id=_uid AND kind='therapist_invitation'
       AND (route='/invite/'||_token OR route='/invitations'
            OR data->>'invitation_id'=_inv.id::text OR body ILIKE '%'||_token||'%');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_declined');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  RETURN jsonb_build_object('ok', true);
END;
$function$;

-- 3. Meeting links: the moderator paths need a current, unsuspended moderator role.
CREATE OR REPLACE FUNCTION public.get_circle_meeting_link(_circle_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    CASE
      WHEN is_active_circle_member(auth.uid(), _circle_id)
        OR is_assigned_circle_moderator(_circle_id, auth.uid())
        OR has_role(auth.uid(), 'admin')
        OR is_active_moderator(auth.uid())
      THEN (SELECT meeting_link FROM public.circles WHERE id = _circle_id)
      ELSE NULL
    END
$function$;

-- 4. Moderator policies check suspension as well as the role.
ALTER POLICY "Moderators can manage assigned waitlist invites" ON public.circle_waitlist_invites
  USING ((select public.is_active_moderator((select auth.uid()))) AND public.is_assigned_circle_moderator(circle_id, (select auth.uid())))
  WITH CHECK ((select public.is_active_moderator((select auth.uid()))) AND public.is_assigned_circle_moderator(circle_id, (select auth.uid())));

ALTER POLICY "Moderators can manage assigned circle members" ON public.circle_members
  USING ((select public.is_active_moderator((select auth.uid()))) AND public.is_assigned_circle_moderator(circle_id, (select auth.uid())))
  WITH CHECK ((select public.is_active_moderator((select auth.uid()))) AND public.is_assigned_circle_moderator(circle_id, (select auth.uid())));

ALTER POLICY "Moderators can view moderation logs" ON public.moderation_logs
  USING ((select public.is_active_moderator((select auth.uid()))));

ALTER POLICY "Moderators can view all circles" ON public.circles
  USING ((select public.is_active_moderator((select auth.uid()))));

ALTER POLICY "Users can view circle members" ON public.circle_members
  USING (
    (select auth.uid()) = user_id
    OR public.user_is_active_member_of_circle((select auth.uid()), circle_id)
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
    OR (select public.is_active_moderator((select auth.uid())))
  );

-- 5. Waitlist advances automatically when a seat frees up; the callable
-- function is for staff only.
CREATE OR REPLACE FUNCTION public._advance_circle_waitlist(p_circle_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_max_size integer; v_active_count integer; v_next record;
BEGIN
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id;
  IF v_max_size IS NULL THEN RETURN; END IF;
  SELECT count(*) INTO v_active_count FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;
  IF v_active_count >= v_max_size THEN RETURN; END IF;
  SELECT * INTO v_next FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'waitlist'::circle_member_status
    ORDER BY joined_at ASC LIMIT 1;
  IF v_next.id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites
    WHERE circle_id = p_circle_id AND user_id = v_next.user_id AND status = 'pending'
  ) THEN
    INSERT INTO public.circle_waitlist_invites (circle_id, user_id, status) VALUES (p_circle_id, v_next.user_id, 'pending');
  END IF;
END; $function$;
REVOKE ALL ON FUNCTION public._advance_circle_waitlist(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.advance_circle_waitlist(p_circle_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL OR NOT (
    public.has_role(v_uid, 'admin'::app_role)
    OR public.is_active_moderator(v_uid)
    OR public.is_assigned_circle_moderator(p_circle_id, v_uid)
  ) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;
  PERFORM public._advance_circle_waitlist(p_circle_id);
END; $function$;

CREATE OR REPLACE FUNCTION public.advance_waitlist_on_seat_freed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' AND NOT (OLD.status = 'active'::circle_member_status AND NEW.status IS DISTINCT FROM OLD.status) THEN
    RETURN NULL;
  END IF;
  BEGIN
    PERFORM public._advance_circle_waitlist(OLD.circle_id);
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN NULL;
END; $function$;
REVOKE ALL ON FUNCTION public.advance_waitlist_on_seat_freed() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS circle_members_advance_waitlist ON public.circle_members;
CREATE TRIGGER circle_members_advance_waitlist
  AFTER DELETE OR UPDATE OF status ON public.circle_members
  FOR EACH ROW EXECUTE FUNCTION public.advance_waitlist_on_seat_freed();

-- 6. A waitlist invitation stays tied to its circle and person.
CREATE OR REPLACE FUNCTION public.enforce_waitlist_invite_immutable()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF NEW.circle_id IS DISTINCT FROM OLD.circle_id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'A waitlist invitation cannot be moved to another circle or person' USING ERRCODE = '42501';
  END IF;
  IF NOT (public.has_role(auth.uid(), 'admin'::app_role) OR public.is_active_moderator(auth.uid()))
     AND (NEW.expires_at IS DISTINCT FROM OLD.expires_at
          OR NEW.invited_at IS DISTINCT FROM OLD.invited_at
          OR NEW.created_at IS DISTINCT FROM OLD.created_at) THEN
    RAISE EXCEPTION 'Only the invitation response can be changed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END; $function$;
REVOKE ALL ON FUNCTION public.enforce_waitlist_invite_immutable() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_enforce_waitlist_invite_immutable ON public.circle_waitlist_invites;
CREATE TRIGGER trg_enforce_waitlist_invite_immutable
  BEFORE UPDATE ON public.circle_waitlist_invites
  FOR EACH ROW EXECUTE FUNCTION public.enforce_waitlist_invite_immutable();

-- 7. Check-ins need the second sign-in step when the account has one set up.
CREATE OR REPLACE FUNCTION public.session_meets_two_step()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
    OR NOT EXISTS (
      SELECT 1 FROM auth.mfa_factors f
      WHERE f.user_id = (select auth.uid()) AND f.status = 'verified'
    )
$function$;
REVOKE ALL ON FUNCTION public.session_meets_two_step() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.session_meets_two_step() TO authenticated, service_role;

DROP POLICY IF EXISTS "Two-step verification required when enabled" ON public.check_ins;
CREATE POLICY "Two-step verification required when enabled" ON public.check_ins
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((select public.session_meets_two_step()))
  WITH CHECK ((select public.session_meets_two_step()));