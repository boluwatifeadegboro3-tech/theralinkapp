-- Share a client's full past practice (tools/Moments) with their therapist on connection,
-- and revoke it on disconnect, alongside check-ins.
CREATE OR REPLACE FUNCTION public.share_history_on_connection()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NEW.status = 'active' AND NEW.client_user_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'active') THEN
    UPDATE public.check_ins SET is_shared_with_therapist = true
    WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
    UPDATE public.user_tool_entries SET is_shared_with_therapist = true
    WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.unshare_history_on_disconnect()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.therapist_clients tc2
                 WHERE tc2.client_user_id = NEW.client_user_id AND tc2.status = 'active' AND tc2.id <> NEW.id) THEN
    UPDATE public.check_ins SET is_shared_with_therapist = false
    WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM false;
    UPDATE public.user_tool_entries SET is_shared_with_therapist = false
    WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM false;
  END IF;
  RETURN NEW;
END;
$function$;

UPDATE public.user_tool_entries ute SET is_shared_with_therapist = true
WHERE is_shared_with_therapist IS DISTINCT FROM true
  AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = ute.user_id AND tc.status = 'active');
