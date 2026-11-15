CREATE OR REPLACE FUNCTION public.notify_therapist_intake_edit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.therapist_user_id IS NOT NULL AND (
    NEW.presenting_concerns IS DISTINCT FROM OLD.presenting_concerns OR
    NEW.relevant_history IS DISTINCT FROM OLD.relevant_history OR
    NEW.current_medications IS DISTINCT FROM OLD.current_medications OR
    NEW.safety_considerations IS DISTINCT FROM OLD.safety_considerations OR
    NEW.goals_for_therapy IS DISTINCT FROM OLD.goals_for_therapy) THEN
    PERFORM public._create_notification(NEW.therapist_user_id, 'intake_updated',
      'A client updated their intake form', 'Review the changes before your next session.',
      '/therapist?tab=clients', jsonb_build_object('therapist_client_id', NEW.therapist_client_id));
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_notify_therapist_intake_edit ON public.client_intake_forms;
CREATE TRIGGER trg_notify_therapist_intake_edit AFTER UPDATE ON public.client_intake_forms
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_intake_edit();