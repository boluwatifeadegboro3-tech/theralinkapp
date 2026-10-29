-- therapist_applications has no server-side guarantee that the fields
-- both application wizards (TherapistSignup.tsx and TherapistOnboarding.tsx)
-- already treat as required client-side — full_name, professional_title,
-- license_type, license_number, bio, welcome_message,
-- first_session_expectations, treatment_philosophy — are actually present.
-- Nothing stops a stray API call (or a future third entry point) from
-- inserting a row with any of these blank, and admins reviewing the queue
-- would have no server-enforced guarantee the data they're approving is
-- complete.
--
-- A table CHECK constraint is the wrong tool here: Postgres re-validates
-- CHECK constraints against the ENTIRE row on every UPDATE, not just the
-- columns being changed (the same issue already hit once in this project —
-- see 20261016123000_cap_message_length.sql). That would mean an admin's
-- plain `UPDATE therapist_applications SET status = 'approved' ...` could
-- start failing on any application row that predates this constraint and
-- happens to have one of these fields blank — blocking approvals on
-- unrelated, already-submitted applications.
--
-- A BEFORE INSERT/UPDATE trigger, gated to only run when the row is being
-- submitted or resubmitted (NEW.status = 'pending'), avoids that entirely:
-- it only ever re-checks a row the applicant is actively putting forward,
-- never a pre-existing row an admin is merely approving or rejecting
-- (those writes set status to 'approved'/'rejected', not 'pending', so the
-- trigger's WHEN clause skips them).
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
  IF length(trim(coalesce(NEW.welcome_message, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: welcome_message' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.first_session_expectations, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: first_session_expectations' USING ERRCODE = '23502';
  END IF;
  IF length(trim(coalesce(NEW.treatment_philosophy, ''))) = 0 THEN
    RAISE EXCEPTION 'application_missing_required_field: treatment_philosophy' USING ERRCODE = '23502';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_application_required_fields ON public.therapist_applications;
CREATE TRIGGER trg_validate_application_required_fields
BEFORE INSERT OR UPDATE ON public.therapist_applications
FOR EACH ROW
WHEN (NEW.status = 'pending')
EXECUTE FUNCTION public.validate_application_required_fields();
