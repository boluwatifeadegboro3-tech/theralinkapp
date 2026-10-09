-- notify_therapist_of_risk_flag() already alerts a client's connected
-- therapist (bell + the generic notification-email pipeline) whenever a
-- risk_flags row is inserted, from any source (crisis-language scanning in
-- messages, check-ins, assessments, etc. — this is a trigger on the table
-- itself, so it fires regardless of what inserted the row).
--
-- The gap: when a client has no active therapist connection yet,
-- v_therapist_id is NULL and the whole alert silently no-ops — exactly the
-- population most likely to be unsupported gets zero escalation. Fix:
-- fall back to notifying every admin when there's no connected therapist
-- to alert, so a human always sees it (admins already have a Risk Flags
-- tab in the console; this makes sure they're actually told to look,
-- rather than relying on them opening it unprompted).
CREATE OR REPLACE FUNCTION public.notify_therapist_of_risk_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_admin_id uuid;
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
  ELSE
    FOR v_admin_id IN
      SELECT user_id FROM public.user_roles WHERE role = 'admin'
    LOOP
      PERFORM public._create_notification(
        v_admin_id,
        'risk_flag',
        'Unassigned client risk alert',
        COALESCE(NEW.reason, 'A client with no connected therapist needs attention.'),
        '/admin',
        jsonb_build_object('risk_flag_id', NEW.id, 'client_id', NEW.user_id)
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$;
