CREATE OR REPLACE FUNCTION public.enforce_credential_status_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Owners may only submit for review (draft/rejected -> pending).
    IF NOT (
      NEW.status = 'pending'
      AND COALESCE(OLD.status, 'draft') IN ('draft', 'rejected')
    ) THEN
      NEW.status := OLD.status;
    END IF;
    NEW.reviewed_at := OLD.reviewed_at;
    NEW.reviewed_by := OLD.reviewed_by;
    NEW.rejection_reason := OLD.rejection_reason;
  ELSIF TG_OP = 'INSERT' THEN
    IF NEW.status IS NULL OR NEW.status IN ('approved', 'verified') THEN
      NEW.status := 'draft';
    END IF;
    NEW.reviewed_at := NULL;
    NEW.reviewed_by := NULL;
    NEW.rejection_reason := NULL;
  END IF;

  RETURN NEW;
END;
$function$;