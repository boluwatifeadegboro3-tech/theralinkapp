-- Quiet mode preferences for therapists
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS therapist_quiet_mode jsonb NOT NULL DEFAULT
    '{"suppress_all_notifications": true, "session_prep_only": false, "risk_flag_override": true, "availability_windows": []}'::jsonb;

-- RPC: promote a waitlisted user to active for a specific circle
CREATE OR REPLACE FUNCTION public.promote_circle_waitlist_member(
  p_circle_id uuid,
  p_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

GRANT EXECUTE ON FUNCTION public.promote_circle_waitlist_member(uuid, uuid) TO authenticated;