
ALTER TABLE public.risk_flags
  ADD COLUMN IF NOT EXISTS resolved_by uuid,
  ADD COLUMN IF NOT EXISTS resolved_at timestamptz,
  ADD COLUMN IF NOT EXISTS resolution_notes text;

-- Accept a proposed session slot and create the video session
CREATE OR REPLACE FUNCTION public.accept_session_slot_proposal(p_proposal_id uuid, p_slot_index integer)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_prop public.session_slot_proposals%ROWTYPE;
  v_tc public.therapist_clients%ROWTYPE;
  v_slot timestamptz;
  v_session_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_prop FROM public.session_slot_proposals WHERE id = p_proposal_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'proposal_not_found'; END IF;
  IF v_prop.status <> 'pending' THEN RAISE EXCEPTION 'proposal_not_pending'; END IF;
  IF v_prop.expires_at IS NOT NULL AND v_prop.expires_at < now() THEN RAISE EXCEPTION 'proposal_expired'; END IF;

  SELECT * INTO v_tc FROM public.therapist_clients WHERE id = v_prop.therapist_client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'relationship_not_found'; END IF;
  IF auth.uid() <> v_tc.therapist_user_id AND auth.uid() <> v_tc.client_user_id THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  v_slot := CASE p_slot_index
    WHEN 1 THEN v_prop.slot_1
    WHEN 2 THEN v_prop.slot_2
    WHEN 3 THEN v_prop.slot_3
    ELSE NULL END;
  IF v_slot IS NULL THEN RAISE EXCEPTION 'invalid_slot'; END IF;

  INSERT INTO public.therapist_client_video_sessions
    (therapist_client_id, room_name, scheduled_for, duration_minutes, status, created_by)
  VALUES (
    v_prop.therapist_client_id,
    'tl-' || replace(gen_random_uuid()::text, '-', ''),
    v_slot,
    COALESCE(v_prop.duration_minutes, 60),
    'scheduled',
    auth.uid()
  )
  RETURNING id INTO v_session_id;

  UPDATE public.session_slot_proposals
     SET status = 'accepted', accepted_slot_index = p_slot_index
   WHERE id = p_proposal_id;

  RETURN v_session_id;
END;
$$;

REVOKE ALL ON FUNCTION public.accept_session_slot_proposal(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_session_slot_proposal(uuid, integer) TO authenticated;

-- Admin: set a user's role
CREATE OR REPLACE FUNCTION public.admin_set_user_role(p_user_id uuid, p_role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role <> p_role;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (p_user_id, p_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'user_role_set', 'profile', p_user_id, jsonb_build_object('role', p_role));
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, app_role) TO authenticated;

-- Moderator: resolve a risk flag
CREATE OR REPLACE FUNCTION public.moderator_resolve_risk_flag(p_flag_id uuid, p_notes text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'moderator') AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.risk_flags
     SET resolved = true,
         resolved_by = auth.uid(),
         resolved_at = now(),
         resolution_notes = p_notes
   WHERE id = p_flag_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'flag_not_found'; END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) TO authenticated;

-- Moderator: add a strike to a member
CREATE OR REPLACE FUNCTION public.moderator_add_strike(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'moderator') AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.profiles
     SET strikes_count = COALESCE(strikes_count, 0) + 1
   WHERE id = p_user_id
  RETURNING strikes_count INTO v_count;

  IF v_count IS NULL THEN RAISE EXCEPTION 'user_not_found'; END IF;

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'moderator_add_strike', 'profile', p_user_id, jsonb_build_object('strikes_count', v_count));

  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.moderator_add_strike(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_add_strike(uuid) TO authenticated;
