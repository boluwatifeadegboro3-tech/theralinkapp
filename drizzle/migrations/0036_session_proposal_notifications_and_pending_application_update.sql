CREATE OR REPLACE FUNCTION public.notify_client_of_session_proposal()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_client_id uuid;
BEGIN
  SELECT client_user_id INTO v_client_id FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF v_client_id IS NOT NULL THEN
    PERFORM public._create_notification(
      v_client_id, 'session_proposal', 'Your therapist proposed a time',
      'Pick a time that works for your next session.', '/my-therapist',
      jsonb_build_object('proposal_id', NEW.id, 'therapist_client_id', NEW.therapist_client_id));
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_client_of_session_proposal ON public.session_slot_proposals;
CREATE TRIGGER trg_notify_client_of_session_proposal
  AFTER INSERT ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.notify_client_of_session_proposal();

CREATE OR REPLACE FUNCTION public.notify_therapist_of_proposal_response()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_therapist_id uuid;
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NEW.status NOT IN ('accepted','declined') THEN RETURN NEW; END IF;
  SELECT therapist_user_id INTO v_therapist_id FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF v_therapist_id IS NOT NULL THEN
    PERFORM public._create_notification(
      v_therapist_id, 'session_proposal_response',
      CASE WHEN NEW.status = 'accepted' THEN 'Client accepted a proposed time' ELSE 'Client declined proposed times' END,
      NULL, '/therapist',
      jsonb_build_object('proposal_id', NEW.id, 'therapist_client_id', NEW.therapist_client_id, 'status', NEW.status));
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_therapist_of_proposal_response ON public.session_slot_proposals;
CREATE TRIGGER trg_notify_therapist_of_proposal_response
  AFTER UPDATE ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_proposal_response();

DROP POLICY IF EXISTS "Users can update own pending applications" ON public.therapist_applications;
CREATE POLICY "Users can update own pending applications" ON public.therapist_applications
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (auth.uid() = user_id AND status = 'pending');