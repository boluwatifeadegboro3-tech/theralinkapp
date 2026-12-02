-- Welcome message, first-session expectations and treatment philosophy are
-- public-profile texts, not verification. The admin approval checklist
-- (src/lib/applicationReview.ts) never required them, but sign-up and this
-- trigger did, so a therapist could not even apply without writing three
-- essays first. They can now be added later from the profile; identity and
-- credential fields stay required on submission.
--
-- Replaces the function from 20261016124500_validate_application_required_fields.sql;
-- the trigger (status = 'pending' only) is unchanged.
CREATE OR REPLACE FUNCTION public.validate_application_required_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF length(trim(coalesce(NEW.full_name, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: full_name' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.professional_title, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: professional_title' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.license_type, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: license_type' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.license_number, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: license_number' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.bio, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: bio' USING ERRCODE = '23502';
  END IF;
  RETURN NEW;
END;
$$;
