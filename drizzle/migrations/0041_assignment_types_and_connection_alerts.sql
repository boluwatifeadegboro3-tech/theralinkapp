ALTER TABLE public.therapist_assignments DROP CONSTRAINT IF EXISTS therapist_assignments_assignment_type_check;
ALTER TABLE public.therapist_assignments ADD CONSTRAINT therapist_assignments_assignment_type_check
  CHECK (assignment_type = ANY (ARRAY['track','module','skill','journal_prompt','custom','moment','assessment','library_guide']));

CREATE OR REPLACE FUNCTION public.notify_client_of_assignment()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  INSERT INTO message_notifications (user_id, message_type, reference_id)
  VALUES (NEW.client_id, 'new_assignment', NEW.id);
  PERFORM public._create_notification(
    NEW.client_id, 'therapist_shared',
    'Your therapist shared something for you',
    LEFT(COALESCE(NEW.title, 'A short practice for between sessions'), 120),
    '/my-therapist?tab=exercises',
    jsonb_build_object('assignment_id', NEW.id));
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.notify_therapist_assignment_completed()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN
    PERFORM public._create_notification(
      NEW.therapist_id, 'assignment_completed',
      'A client completed what you shared',
      LEFT(COALESCE(NEW.title, 'Assignment'), 120),
      '/therapist?tab=workspace&client=' || NEW.client_id::text,
      jsonb_build_object('assignment_id', NEW.id, 'client_id', NEW.client_id));
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_therapist_assignment_completed ON public.therapist_assignments;
CREATE TRIGGER trg_notify_therapist_assignment_completed AFTER UPDATE OF status ON public.therapist_assignments
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_assignment_completed();

CREATE OR REPLACE FUNCTION public.notify_video_session_booked()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _client uuid; _therapist uuid;
BEGIN
  IF COALESCE(NEW.is_demo, false) THEN RETURN NEW; END IF;
  SELECT client_user_id, therapist_user_id INTO _client, _therapist
  FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF _client IS NOT NULL AND NEW.created_by IS DISTINCT FROM _client THEN
    PERFORM public._create_notification(
      _client, 'video_session_booked',
      'Your therapist booked a video session',
      'The join button appears on your home screen 10 minutes before it starts.',
      '/dashboard',
      jsonb_build_object('video_session_id', NEW.id, 'scheduled_for', NEW.scheduled_for));
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_video_session_booked ON public.therapist_client_video_sessions;
CREATE TRIGGER trg_notify_video_session_booked AFTER INSERT ON public.therapist_client_video_sessions
FOR EACH ROW EXECUTE FUNCTION public.notify_video_session_booked();