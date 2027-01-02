DO $$
DECLARE v_tc public.therapist_clients%ROWTYPE;
BEGIN
 SELECT * INTO v_tc FROM public.therapist_clients WHERE client_user_id IS NOT NULL AND status='active' LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'No connection available for booking guard check'; END IF;
 BEGIN
  DELETE FROM public.therapist_session_fees WHERE therapist_id=v_tc.therapist_user_id;
  DELETE FROM public.therapist_free_session_choices WHERE therapist_id=v_tc.therapist_user_id;
  INSERT INTO public.session_requests(therapist_client_id,requested_by,proposed_time,status) VALUES(v_tc.id,v_tc.client_user_id,now()+interval '365 days','pending');
  RAISE EXCEPTION 'request_guard_did_not_block';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'session_fee_not_set' THEN RAISE; END IF; END;
 BEGIN
  DELETE FROM public.therapist_session_fees WHERE therapist_id=v_tc.therapist_user_id;
  DELETE FROM public.therapist_free_session_choices WHERE therapist_id=v_tc.therapist_user_id;
  INSERT INTO public.session_slot_proposals(therapist_client_id,proposed_by,slot_1,status) VALUES(v_tc.id,v_tc.therapist_user_id,now()+interval '365 days','pending');
  RAISE EXCEPTION 'proposal_guard_did_not_block';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'session_fee_not_set' THEN RAISE; END IF; END;
 BEGIN
  DELETE FROM public.therapist_session_fees WHERE therapist_id=v_tc.therapist_user_id;
  DELETE FROM public.therapist_free_session_choices WHERE therapist_id=v_tc.therapist_user_id;
  INSERT INTO public.therapist_client_video_sessions(therapist_client_id,created_by,room_name,scheduled_for,status) VALUES(v_tc.id,v_tc.therapist_user_id,'guard-test',now()+interval '365 days','scheduled');
  RAISE EXCEPTION 'video_guard_did_not_block';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'session_fee_not_set' THEN RAISE; END IF; END;
END $$;