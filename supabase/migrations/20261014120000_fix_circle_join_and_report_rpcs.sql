-- Fixes two broken core Circles flows found in a pre-launch audit:
--
-- 1. Joining a circle / accepting a waitlist invite / waitlist auto-promotion
--    on leave are all rejected today. The INSERT policy on circle_members
--    only allows a regular user to insert status='waitlist' (added by
--    20260914170550), and the self-status-change trigger from that same
--    migration blocks a member from ever promoting their own row from
--    waitlist to active. The INSERT policy on circle_waitlist_invites is
--    admin/moderator-only (20260107230028), so a leaving/declining member
--    can't queue the next waitlisted person either. Client code
--    (src/pages/Circles.tsx) was never updated to match, so every one of
--    these self-service paths throws and is caught as a generic error.
--
--    Fix: three narrow SECURITY DEFINER RPCs that do the privileged writes
--    on the caller's behalf, scoped tightly to the caller's own row/next
--    waitlisted member, plus a carve-out in the self-status-change trigger
--    (gated by a session-local flag only these RPCs set) so a genuine
--    waitlist->active self-promotion isn't treated the same as a member
--    trying to grant themselves membership directly.
--
-- 2. Reporting an incident in a circle is completely broken for every
--    regular member: 20260120203208 ("Regular circle members should not be
--    able to create moderation logs") removed the entire member-report
--    clause instead of just tightening it, so the INSERT policy on
--    moderation_logs is now admin/moderator-only. The feature's own UI
--    (CircleCard's report dialog) still assumes members can report.
--
--    Fix: restore member reporting, scoped safely this time —
--    reporter_user_id must equal the caller (no impersonation) and the
--    caller must be an active member of the circle being reported on.

-- --- 1a. Self-promotion carve-out in the status-change trigger ---------

CREATE OR REPLACE FUNCTION public.prevent_circle_member_self_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND auth.uid() = OLD.user_id
     AND NOT has_role(auth.uid(), 'admin'::app_role)
     AND NOT is_assigned_circle_moderator(OLD.circle_id, auth.uid())
     AND NOT (
       current_setting('theralink.circle_self_join_rpc', true) = 'on'
       AND OLD.status = 'waitlist'::circle_member_status
       AND NEW.status = 'active'::circle_member_status
     )
  THEN
    RAISE EXCEPTION 'Members cannot change their own circle membership status';
  END IF;
  RETURN NEW;
END;
$$;

-- --- 1b. join_circle: join directly if there's room, else waitlist ------

CREATE OR REPLACE FUNCTION public.join_circle(p_circle_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_max_size integer;
  v_active_count integer;
  v_is_staff boolean;
  v_existing record;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id;
  IF v_max_size IS NULL THEN
    RAISE EXCEPTION 'Circle not found';
  END IF;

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

  IF v_existing.id IS NOT NULL THEN
    IF v_existing.status = 'active'::circle_member_status THEN
      RETURN 'already_active';
    END IF;
    IF v_active_count >= v_max_size AND NOT v_is_staff THEN
      RETURN 'waitlist';
    END IF;
    PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
    UPDATE public.circle_members SET status = 'active'::circle_member_status WHERE id = v_existing.id;
    PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
    RETURN 'active';
  END IF;

  IF v_active_count >= v_max_size AND NOT v_is_staff THEN
    INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'waitlist');
    RETURN 'waitlist';
  END IF;

  INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'active');
  RETURN 'active';
END;
$$;

REVOKE ALL ON FUNCTION public.join_circle(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_circle(uuid) TO authenticated;

-- --- 1c. promote_own_circle_membership: accept a waitlist invite --------

CREATE OR REPLACE FUNCTION public.promote_own_circle_membership(p_circle_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
  UPDATE public.circle_members
  SET status = 'active'::circle_member_status
  WHERE circle_id = p_circle_id AND user_id = v_user_id AND status = 'waitlist'::circle_member_status;
  PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
END;
$$;

REVOKE ALL ON FUNCTION public.promote_own_circle_membership(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_own_circle_membership(uuid) TO authenticated;

-- --- 1d. advance_circle_waitlist: invite the next waitlisted member ------
-- Safe to call by any authenticated user (idempotent, capacity-checked) —
-- used after a member leaves or declines, when a spot may have opened.

CREATE OR REPLACE FUNCTION public.advance_circle_waitlist(p_circle_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_max_size integer;
  v_active_count integer;
  v_next record;
BEGIN
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id;
  IF v_max_size IS NULL THEN
    RETURN;
  END IF;

  SELECT count(*) INTO v_active_count FROM public.circle_members
  WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;

  IF v_active_count >= v_max_size THEN
    RETURN;
  END IF;

  SELECT * INTO v_next FROM public.circle_members
  WHERE circle_id = p_circle_id AND status = 'waitlist'::circle_member_status
  ORDER BY joined_at ASC
  LIMIT 1;

  IF v_next.id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites
    WHERE circle_id = p_circle_id AND user_id = v_next.user_id AND status = 'pending'
  ) THEN
    INSERT INTO public.circle_waitlist_invites (circle_id, user_id, status)
    VALUES (p_circle_id, v_next.user_id, 'pending');
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.advance_circle_waitlist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.advance_circle_waitlist(uuid) TO authenticated;

-- --- 2. Restore member incident reporting, scoped to the reporter -------
-- The existing "Moderators can create logs for assigned circles" policy
-- (admin / is_circle_moderator) is left untouched; this adds a second,
-- narrowly-scoped INSERT policy alongside it (RLS policies are OR'd).

CREATE POLICY "Active members can report incidents in their own circle"
ON public.moderation_logs
FOR INSERT
WITH CHECK (
  reporter_user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE circle_id = moderation_logs.circle_id
    AND user_id = auth.uid()
    AND status = 'active'::circle_member_status
  )
);
