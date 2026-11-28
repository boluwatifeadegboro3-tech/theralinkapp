CREATE OR REPLACE FUNCTION public.advance_circle_waitlist(p_circle_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_max_size integer; v_active_count integer; v_next record; v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501'; END IF;
  IF NOT (
    public.has_role(v_uid, 'admin'::app_role)
    OR public.has_role(v_uid, 'moderator'::app_role)
    OR EXISTS (SELECT 1 FROM public.circle_members WHERE circle_id = p_circle_id AND user_id = v_uid)
    OR EXISTS (SELECT 1 FROM public.circle_waitlist_invites WHERE circle_id = p_circle_id AND user_id = v_uid)
  ) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;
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

REVOKE EXECUTE ON FUNCTION public.advance_circle_waitlist(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.advance_circle_waitlist(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_active_moderator(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'moderator'::app_role)
    AND NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = _user_id
        AND (coalesce(p.is_banned, false) OR (p.suspended_until IS NOT NULL AND p.suspended_until > now()))
    )
$$;
REVOKE EXECUTE ON FUNCTION public.is_active_moderator(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_active_moderator(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Moderators can view risk flags" ON public.risk_flags;
CREATE POLICY "Moderators can view risk flags" ON public.risk_flags FOR SELECT TO authenticated
  USING ((select public.is_active_moderator((select auth.uid()))));
DROP POLICY IF EXISTS "Moderators can resolve risk flags" ON public.risk_flags;
CREATE POLICY "Moderators can resolve risk flags" ON public.risk_flags FOR UPDATE TO authenticated
  USING ((select public.is_active_moderator((select auth.uid()))))
  WITH CHECK ((select public.is_active_moderator((select auth.uid()))));

DROP POLICY IF EXISTS "Therapist or shared client reads plan" ON public.therapist_treatment_plans;
CREATE POLICY "Therapist or shared client reads plan" ON public.therapist_treatment_plans FOR SELECT TO authenticated
  USING (
    ((client_user_id = (select auth.uid())) AND shared_with_client)
    OR ((therapist_user_id = (select auth.uid())) AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = (select auth.uid())
        AND tc.client_user_id = therapist_treatment_plans.client_user_id
        AND tc.status = 'active'))
  );

DROP POLICY IF EXISTS "Therapist or client can read plan" ON public.therapist_coping_plans;
CREATE POLICY "Therapist or client can read plan" ON public.therapist_coping_plans FOR SELECT TO authenticated
  USING (
    (client_user_id = (select auth.uid()))
    OR ((therapist_user_id = (select auth.uid())) AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = (select auth.uid())
        AND tc.client_user_id = therapist_coping_plans.client_user_id
        AND tc.status = 'active'))
  );