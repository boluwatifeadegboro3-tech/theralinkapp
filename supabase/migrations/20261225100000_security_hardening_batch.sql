-- Security hardening from the scan of 25 Dec 2026. Safe to run more than once.
-- "Direct" below means a write sent straight to the table by a signed-in or
-- signed-out browser (current_user anon/authenticated). Server code and the
-- app's own database functions are not restricted by these guards.

-- 1. Therapists read a client's completed steps only through a function that
--    returns the five fields the screen shows, never the client's ratings or words.
CREATE OR REPLACE FUNCTION public.get_client_action_completions_for_therapist(p_client_id uuid, p_limit integer DEFAULT 10)
RETURNS TABLE (id uuid, action_title text, focus_area text, completed_at timestamptz, found_helpful boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT a.id, a.action_title, a.focus_area, a.completed_at, a.found_helpful
  FROM public.action_completions a
  WHERE a.user_id = p_client_id
    AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                WHERE tc.client_user_id = p_client_id AND tc.therapist_user_id = auth.uid() AND tc.status = 'active')
    AND public.therapist_may_see_kind(a.user_id, a.completed_at, 'practices')
  ORDER BY a.completed_at DESC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 10), 1), 50);
$$;
REVOKE ALL ON FUNCTION public.get_client_action_completions_for_therapist(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_client_action_completions_for_therapist(uuid, integer) TO authenticated, service_role;
DROP POLICY IF EXISTS "Therapists can view connected client action completions" ON public.action_completions;

-- 2. Members read circle details through get_discoverable_circles(), which
--    leaves out who moderates; the full row stays with moderators and admins.
DROP POLICY IF EXISTS "Circle members can view their circles" ON public.circles;

-- 3. Members see who is in their circle, not who is waiting or was removed.
DROP POLICY IF EXISTS "Users can view circle members" ON public.circle_members;
CREATE POLICY "Users can view circle members" ON public.circle_members
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR (status = 'active'::circle_member_status AND public.user_is_active_member_of_circle((select auth.uid()), circle_id))
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
    OR (select public.is_active_moderator((select auth.uid())))
  );

-- 4. Nobody, staff included, makes themselves an active member by writing the
--    row directly: joining goes through join_circle / the waitlist invitation.
CREATE OR REPLACE FUNCTION public.block_direct_self_activation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated')
     AND NEW.status = 'active'::circle_member_status
     AND NEW.user_id = auth.uid()
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status OR OLD.user_id IS DISTINCT FROM NEW.user_id) THEN
    RAISE EXCEPTION 'Join a circle from the Circles page, not by editing your own membership' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS circle_members_block_direct_self_activation ON public.circle_members;
CREATE TRIGGER circle_members_block_direct_self_activation
  BEFORE INSERT OR UPDATE ON public.circle_members
  FOR EACH ROW EXECUTE FUNCTION public.block_direct_self_activation();

-- 5. Only admins change a circle's size or its moderator.
CREATE OR REPLACE FUNCTION public.keep_circle_size_admin_only()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    NEW.max_size := OLD.max_size;
    NEW.moderator_user_id := OLD.moderator_user_id;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS circles_keep_size_admin_only ON public.circles;
CREATE TRIGGER circles_keep_size_admin_only
  BEFORE UPDATE ON public.circles
  FOR EACH ROW EXECUTE FUNCTION public.keep_circle_size_admin_only();

-- 6. Joining respects the queue: an open seat goes to the person invited to it,
--    then to whoever has waited longest. Staff no longer skip a full circle.
CREATE OR REPLACE FUNCTION public.join_circle(p_circle_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_max_size integer;
  v_active_count integer;
  v_is_staff boolean;
  v_existing record;
  v_has_invite boolean;
  v_held integer;
  v_ahead boolean;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501'; END IF;
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id FOR UPDATE;
  IF v_max_size IS NULL THEN RAISE EXCEPTION 'Circle not found'; END IF;
  v_is_staff := has_role(v_user_id, 'admin'::app_role) OR has_role(v_user_id, 'moderator'::app_role);
  IF NOT v_is_staff AND EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE user_id = v_user_id AND status = 'active'::circle_member_status AND circle_id <> p_circle_id
  ) THEN
    RAISE EXCEPTION 'Already an active member of another circle' USING ERRCODE = 'P0001';
  END IF;
  SELECT * INTO v_existing FROM public.circle_members WHERE circle_id = p_circle_id AND user_id = v_user_id;
  SELECT count(*) INTO v_active_count FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;

  v_has_invite := EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites i
    WHERE i.circle_id = p_circle_id AND i.user_id = v_user_id
      AND i.status IN ('pending', 'accepted') AND (i.expires_at IS NULL OR i.expires_at > now()));
  -- Seats being held for other people who have been invited.
  SELECT count(*) INTO v_held FROM public.circle_waitlist_invites i
    WHERE i.circle_id = p_circle_id AND i.user_id <> v_user_id
      AND i.status = 'pending' AND (i.expires_at IS NULL OR i.expires_at > now());
  -- Someone else has been waiting longer.
  v_ahead := EXISTS (
    SELECT 1 FROM public.circle_members m
    WHERE m.circle_id = p_circle_id AND m.status = 'waitlist'::circle_member_status AND m.user_id <> v_user_id
      AND (v_existing.id IS NULL OR m.joined_at < v_existing.joined_at
           OR (m.joined_at = v_existing.joined_at AND m.id < v_existing.id)));

  IF v_existing.id IS NOT NULL THEN
    IF v_existing.status = 'active'::circle_member_status THEN RETURN 'already_active'; END IF;
    IF v_existing.status <> 'waitlist'::circle_member_status THEN
      RAISE EXCEPTION 'This membership cannot be changed here' USING ERRCODE = '42501';
    END IF;
    IF v_active_count >= v_max_size THEN RETURN 'waitlist'; END IF;
    IF NOT v_has_invite AND (v_ahead OR v_active_count + v_held >= v_max_size) THEN RETURN 'waitlist'; END IF;
    PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
    UPDATE public.circle_members SET status = 'active'::circle_member_status WHERE id = v_existing.id;
    PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
    RETURN 'active';
  END IF;

  IF v_active_count >= v_max_size OR v_ahead OR v_active_count + v_held >= v_max_size THEN
    INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'waitlist');
    RETURN 'waitlist';
  END IF;
  INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'active');
  RETURN 'active';
END; $function$;

-- 7. Whoever manages a waitlist cannot pick themselves from it.
CREATE OR REPLACE FUNCTION public.promote_circle_waitlist_member(p_circle_id uuid, p_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_member_id uuid;
  v_max integer;
  v_active_count integer;
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT (
    has_role(v_caller, 'admin') OR
    has_role(v_caller, 'moderator') OR
    is_assigned_circle_moderator(p_circle_id, v_caller) OR
    EXISTS (SELECT 1 FROM circles WHERE id = p_circle_id AND moderator_user_id = v_caller)
  ) THEN
    RAISE EXCEPTION 'Unauthorized: cannot manage this circle';
  END IF;

  IF p_user_id = v_caller THEN
    RAISE EXCEPTION 'You cannot move yourself off the waitlist' USING ERRCODE = '42501';
  END IF;

  SELECT id INTO v_member_id
  FROM circle_members
  WHERE circle_id = p_circle_id
    AND user_id = p_user_id
    AND status = 'waitlist'
  LIMIT 1;

  IF v_member_id IS NULL THEN
    RAISE EXCEPTION 'User is not on the waitlist for this circle';
  END IF;

  SELECT COALESCE(max_size, 10) INTO v_max FROM circles WHERE id = p_circle_id;
  SELECT COUNT(*) INTO v_active_count
  FROM circle_members
  WHERE circle_id = p_circle_id AND status = 'active';

  IF v_active_count >= v_max THEN
    RAISE EXCEPTION 'Circle is full (% / %)', v_active_count, v_max;
  END IF;

  UPDATE circle_members
  SET status = 'active', joined_at = now()
  WHERE id = v_member_id;

  INSERT INTO message_notifications (user_id, message_type, reference_id)
  VALUES (p_user_id, 'circle_waitlist_promoted', p_circle_id)
  ON CONFLICT DO NOTHING;
END;
$function$;

-- 8. Dates the app reports from cannot be chosen by the person writing the row.
--    Arguments: the date column, and how far back a new row may be dated
--    (for entries saved while offline); nothing may be dated ahead.
CREATE OR REPLACE FUNCTION public.keep_row_time_honest()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
DECLARE
  v_col text := TG_ARGV[0];
  v_back interval := COALESCE(TG_ARGV[1], '0')::interval;
  v_value timestamptz;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    v_value := (to_jsonb(NEW) ->> v_col)::timestamptz;
    IF v_value IS NULL OR v_value > now() + interval '5 minutes' OR v_value < now() - v_back THEN
      v_value := now();
    END IF;
  ELSE
    v_value := (to_jsonb(OLD) ->> v_col)::timestamptz;
  END IF;
  RETURN jsonb_populate_record(NEW, jsonb_build_object(v_col, v_value));
END $$;

DROP TRIGGER IF EXISTS keep_time_honest ON public.check_in_metadata;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.check_in_metadata
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '48 hours');
DROP TRIGGER IF EXISTS keep_time_honest ON public.check_in_dimensions;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.check_in_dimensions
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '48 hours');
DROP TRIGGER IF EXISTS keep_time_honest ON public.action_completions;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.action_completions
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('completed_at', '48 hours');
DROP TRIGGER IF EXISTS keep_time_honest ON public.captured_moments;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.captured_moments
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '48 hours');
DROP TRIGGER IF EXISTS keep_time_honest ON public.chat_messages;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '10 minutes');
DROP TRIGGER IF EXISTS keep_time_honest ON public.analytics_events;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.analytics_events
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '0');
DROP TRIGGER IF EXISTS keep_time_honest ON public.client_errors;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.client_errors
  FOR EACH ROW EXECUTE FUNCTION public.keep_row_time_honest('created_at', '0');

-- A conversation's "last active" time is when it was really touched.
CREATE OR REPLACE FUNCTION public.keep_conversation_times_honest()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
    NEW.updated_at := now();
  ELSE
    NEW.created_at := OLD.created_at;
    IF NEW.updated_at IS DISTINCT FROM OLD.updated_at THEN NEW.updated_at := now(); END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS keep_time_honest ON public.chat_conversations;
CREATE TRIGGER keep_time_honest BEFORE INSERT OR UPDATE ON public.chat_conversations
  FOR EACH ROW EXECUTE FUNCTION public.keep_conversation_times_honest();

-- 9. Check-in details need the extra sign-in code, as check-ins already do.
DROP POLICY IF EXISTS "Two-step verification required when enabled" ON public.check_in_dimensions;
CREATE POLICY "Two-step verification required when enabled" ON public.check_in_dimensions
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((select public.session_meets_two_step()))
  WITH CHECK ((select public.session_meets_two_step()));

-- 10. A connection request expires when it was set to; nobody extends it.
CREATE OR REPLACE FUNCTION public.keep_client_request_dates()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    NEW.expires_at := OLD.expires_at;
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_client_request_keep_dates ON public.client_requests;
CREATE TRIGGER trg_client_request_keep_dates BEFORE UPDATE ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.keep_client_request_dates();

-- 11. Entries a client removed are no longer readable by their therapist.
DROP POLICY IF EXISTS "Therapists read consented tool entries" ON public.user_tool_entries;
CREATE POLICY "Therapists read consented tool entries" ON public.user_tool_entries
  FOR SELECT TO authenticated
  USING (
    dismissed_at IS NULL
    AND public.therapist_can_view_client((select auth.uid()), user_id)
    AND (is_shared_with_therapist OR public.has_signed_client_history_consent((select auth.uid()), user_id))
  );

-- 12. A suspended or banned administrator loses the app settings.
CREATE OR REPLACE FUNCTION public.account_in_good_standing()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND (COALESCE(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now())));
$$;
REVOKE ALL ON FUNCTION public.account_in_good_standing() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.account_in_good_standing() TO authenticated, service_role;

DROP POLICY IF EXISTS "Admins read admin_settings" ON public.admin_settings;
CREATE POLICY "Admins read admin_settings" ON public.admin_settings
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)) AND (select public.account_in_good_standing()));
DROP POLICY IF EXISTS "Admins update admin_settings" ON public.admin_settings;
CREATE POLICY "Admins update admin_settings" ON public.admin_settings
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)) AND (select public.account_in_good_standing()))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)) AND (select public.account_in_good_standing()));

-- 13. Opening an already-used invitation again does nothing and tells nobody.
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  -- Already accepted by this person and still connected: nothing to do.
  IF v_used_by = auth.uid() AND EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = v_therapist_id AND tc.client_user_id = auth.uid() AND tc.status = 'active'
  ) THEN
    RETURN v_therapist_id;
  END IF;

  -- Plan full: nothing connects and the code stays unused. NULL tells the app; the therapist is told (once a day).
  IF public._client_connection_blocked(v_therapist_id, auth.uid()) THEN
    PERFORM public._note_client_limit_attempt(v_therapist_id);
    RETURN NULL;
  END IF;

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by = auth.uid() WHERE token = p_token;

  IF v_used_by IS NULL THEN
    INSERT INTO public.therapist_invite_tokens (therapist_user_id)
    VALUES (v_therapist_id);
  END IF;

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

-- 14. A bill keeps the amount, currency and client it was created with, and
--     card payments and refunds are only ever recorded by the server.
CREATE OR REPLACE FUNCTION public.guard_session_charge_direct_writes()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.amount IS NULL OR NEW.amount < 0 OR NEW.amount > 10000000 THEN
      RAISE EXCEPTION 'invalid_charge_amount' USING ERRCODE = '23514';
    END IF;
    IF NEW.currency IS NULL OR NEW.currency !~ '^[A-Za-z]{3}$' THEN
      RAISE EXCEPTION 'invalid_charge_currency' USING ERRCODE = '23514';
    END IF;
    IF NEW.paid_via = 'card' OR NEW.stripe_checkout_session_id IS NOT NULL OR NEW.refunded_at IS NOT NULL THEN
      RAISE EXCEPTION 'Card payments and refunds are recorded by Theralink, not by hand' USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.amount IS DISTINCT FROM OLD.amount OR NEW.currency IS DISTINCT FROM OLD.currency
     OR NEW.client_id IS DISTINCT FROM OLD.client_id OR NEW.therapist_id IS DISTINCT FROM OLD.therapist_id THEN
    RAISE EXCEPTION 'A bill cannot be changed after it is created. Remove it and create a new one.' USING ERRCODE = '42501';
  END IF;
  IF (OLD.paid_via = 'card' OR NEW.paid_via = 'card')
     AND (NEW.paid_via IS DISTINCT FROM OLD.paid_via OR NEW.paid_status IS DISTINCT FROM OLD.paid_status
          OR NEW.paid_at IS DISTINCT FROM OLD.paid_at) THEN
    RAISE EXCEPTION 'Card payments are recorded by Theralink, not by hand' USING ERRCODE = '42501';
  END IF;
  NEW.stripe_checkout_session_id := OLD.stripe_checkout_session_id;
  NEW.refunded_at := OLD.refunded_at;
  NEW.refund_reason := OLD.refund_reason;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_direct_writes ON public.session_charges;
CREATE TRIGGER guard_direct_writes BEFORE INSERT OR UPDATE ON public.session_charges
  FOR EACH ROW EXECUTE FUNCTION public.guard_session_charge_direct_writes();

-- 15. Removing someone from an organisation frees their seat, in the database,
--     so it no longer depends on the browser being allowed to update the licence.
CREATE OR REPLACE FUNCTION public.free_org_seat_on_member_removal()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF OLD.role = 'member' THEN
    UPDATE public.organization_licenses
       SET used_seats = GREATEST(used_seats - 1, 0)
     WHERE organization_id = OLD.organization_id;
  END IF;
  RETURN OLD;
END $$;
DROP TRIGGER IF EXISTS on_org_member_removed_free_seat ON public.organization_members;
CREATE TRIGGER on_org_member_removed_free_seat AFTER DELETE ON public.organization_members
  FOR EACH ROW EXECUTE FUNCTION public.free_org_seat_on_member_removal();

-- 16. A client can cancel a session and nothing else; the calendar link on a
--     session is only ever written by the server.
CREATE OR REPLACE FUNCTION public.guard_video_session_direct_updates()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
DECLARE v_status text;
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN RETURN NEW; END IF;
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
END $$;
DROP TRIGGER IF EXISTS guard_direct_updates ON public.therapist_client_video_sessions;
CREATE TRIGGER guard_direct_updates BEFORE UPDATE ON public.therapist_client_video_sessions
  FOR EACH ROW EXECUTE FUNCTION public.guard_video_session_direct_updates();

-- 17. A therapist can mark a milestone as seen; it stays with its client.
CREATE OR REPLACE FUNCTION public.keep_client_milestone_fixed()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    NEW.client_id := OLD.client_id;
    NEW.kind := OLD.kind;
    NEW.created_at := OLD.created_at;
    NEW.surfaced_in_digest_at := OLD.surfaced_in_digest_at;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS keep_milestone_fixed ON public.client_milestones;
CREATE TRIGGER keep_milestone_fixed BEFORE UPDATE ON public.client_milestones
  FOR EACH ROW EXECUTE FUNCTION public.keep_client_milestone_fixed();
