-- Stop sending risk-flag alerts to admins for people with no connected therapist.
--
-- Theralink is not monitored by a person. An "Unassigned client risk alert"
-- that nobody acts on gives the person nothing, moves their most sensitive
-- words to someone who will not respond, and implies a duty of care the
-- service does not provide. The person is shown crisis routes for their
-- country at the moment of detection instead (Thera chat, check-ins).
--
-- A connected therapist is still alerted, as before: they have a professional
-- relationship with the client, and the client is told in the chat that the
-- therapist will get a note.
--
-- This replaces the admin branch added in
-- 20261009010000_escalate_unassigned_risk_flags_to_admin.sql.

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

    PERFORM public._create_notification(
      v_therapist_id,
      'risk_flag',
      'Client risk alert',
      COALESCE(NEW.reason, 'A client check-in or message needs your attention.'),
      '/therapist',
      jsonb_build_object('risk_flag_id', NEW.id, 'client_id', NEW.user_id)
    );
  END IF;

  RETURN NEW;
END;
$$;
