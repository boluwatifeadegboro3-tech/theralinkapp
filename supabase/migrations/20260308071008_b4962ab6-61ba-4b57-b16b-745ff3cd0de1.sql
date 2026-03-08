
-- =========================================================
-- 1. Notify therapist when a client gets a risk flag
-- =========================================================
CREATE OR REPLACE FUNCTION public.notify_therapist_of_risk_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
BEGIN
  SELECT therapist_user_id INTO v_therapist_id
  FROM therapist_clients
  WHERE client_user_id = NEW.user_id
    AND status = 'active'
  LIMIT 1;

  IF v_therapist_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_therapist_id, 'risk_flag', NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_risk_flag_created ON public.risk_flags;
CREATE TRIGGER on_risk_flag_created
  AFTER INSERT ON public.risk_flags
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_risk_flag();

-- =========================================================
-- 2. Notify client when a therapist assigns them an exercise
-- =========================================================
CREATE OR REPLACE FUNCTION public.notify_client_of_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO message_notifications (user_id, message_type, reference_id)
  VALUES (NEW.client_id, 'new_assignment', NEW.id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_assignment_created ON public.therapist_assignments;
CREATE TRIGGER on_assignment_created
  AFTER INSERT ON public.therapist_assignments
  FOR EACH ROW EXECUTE FUNCTION public.notify_client_of_assignment();

-- =========================================================
-- 3. Notify recipient when a therapist/client message is sent
-- =========================================================
CREATE OR REPLACE FUNCTION public.notify_message_recipient()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recipient_id uuid;
BEGIN
  SELECT
    CASE
      WHEN tc.client_user_id = NEW.sender_id THEN tc.therapist_user_id
      ELSE tc.client_user_id
    END INTO v_recipient_id
  FROM therapist_clients tc
  WHERE tc.id = NEW.therapist_client_id;

  IF v_recipient_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_recipient_id, 'therapist_client', NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_message_sent ON public.therapist_client_messages;
CREATE TRIGGER on_message_sent
  AFTER INSERT ON public.therapist_client_messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_message_recipient();
