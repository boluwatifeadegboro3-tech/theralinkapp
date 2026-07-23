CREATE OR REPLACE FUNCTION public.trigger_credential_reverification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF OLD.status = 'approved' AND (
        NEW.license_number IS DISTINCT FROM OLD.license_number
     OR NEW.license_type IS DISTINCT FROM OLD.license_type
     OR NEW.license_state IS DISTINCT FROM OLD.license_state
     OR NEW.license_expiry IS DISTINCT FROM OLD.license_expiry
  ) THEN
    NEW.status := 'pending';
    NEW.reverification_requested_at := now();
  END IF;
  RETURN NEW;
END;
$function$;