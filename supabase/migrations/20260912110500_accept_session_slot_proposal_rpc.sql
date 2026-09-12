-- Accepting a therapist's proposed session time silently failed: the client
-- UI (SessionSlotPicker) marks the proposal accepted, then tries to insert
-- directly into therapist_client_video_sessions as the client — but the
-- only INSERT policy on that table requires the caller to be the
-- *therapist* of the relationship. The insert was rejected by RLS, the
-- error swallowed into a generic toast, and the proposal had already
-- vanished from the pending list with no session ever created.
--
-- Fix: a SECURITY DEFINER RPC that verifies the caller is the client on
-- the proposal's therapist_client relationship, then atomically marks the
-- proposal accepted and creates the video session row.
CREATE OR REPLACE FUNCTION public.accept_session_slot_proposal(
  p_proposal_id uuid,
  p_slot_index integer
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_proposal public.session_slot_proposals%ROWTYPE;
  v_client_user_id uuid;
  v_slot_time timestamptz;
  v_room_name text;
  v_session_id uuid;
BEGIN
  SELECT * INTO v_proposal
  FROM public.session_slot_proposals
  WHERE id = p_proposal_id
  FOR UPDATE;

  IF v_proposal.id IS NULL THEN
    RAISE EXCEPTION 'Proposal not found';
  END IF;

  SELECT client_user_id INTO v_client_user_id
  FROM public.therapist_clients
  WHERE id = v_proposal.therapist_client_id;

  IF v_client_user_id IS NULL OR v_client_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;

  IF v_proposal.status <> 'pending' THEN
    RAISE EXCEPTION 'Proposal is no longer pending';
  END IF;

  IF v_proposal.expires_at IS NOT NULL AND v_proposal.expires_at < now() THEN
    RAISE EXCEPTION 'Proposal has expired';
  END IF;

  v_slot_time := CASE p_slot_index
    WHEN 1 THEN v_proposal.slot_1
    WHEN 2 THEN v_proposal.slot_2
    WHEN 3 THEN v_proposal.slot_3
    ELSE NULL
  END;

  IF v_slot_time IS NULL THEN
    RAISE EXCEPTION 'Invalid slot index';
  END IF;

  v_room_name := 'theralink-tc-' || left(replace(gen_random_uuid()::text, '-', ''), 12);

  INSERT INTO public.therapist_client_video_sessions (
    therapist_client_id, room_name, scheduled_for, duration_minutes, created_by
  ) VALUES (
    v_proposal.therapist_client_id, v_room_name, v_slot_time, v_proposal.duration_minutes, auth.uid()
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
