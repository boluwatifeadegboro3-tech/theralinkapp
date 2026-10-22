-- The therapist-application approval UI (TherapistApplicationsTab.tsx) already
-- disables its own "Approve" button when required fields (bio, specialties,
-- credentials, etc. — see src/lib/applicationReview.ts) are missing. That
-- check is client-side only: the three writes it guards (grant the
-- therapist role, make the profile discoverable, mark the application
-- approved) are three separate, ordinary client calls, so nothing stops a
-- direct API call from skipping the UI entirely and approving an
-- incomplete profile anyway — which is how a publicly-listed therapist can
-- end up with no bio, no specialties and no credentials showing.
--
-- Moves the same required-field floor server-side and makes the three
-- writes atomic, so the completeness gate actually holds regardless of how
-- the approval is triggered. Mirrors the *required* checks in
-- reviewApplication() (src/lib/applicationReview.ts) — advised/optional
-- checks there stay advisory only and are not enforced here.

CREATE OR REPLACE FUNCTION public.admin_approve_therapist_application(_application_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _app public.therapist_applications%ROWTYPE;
  _prof public.profiles%ROWTYPE;
  _missing text[] := ARRAY[]::text[];
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO _app FROM public.therapist_applications WHERE id = _application_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'application_not_found';
  END IF;
  IF _app.status <> 'pending' THEN
    RAISE EXCEPTION 'application_not_pending';
  END IF;

  SELECT * INTO _prof FROM public.profiles WHERE id = _app.user_id;

  IF NOT (length(trim(coalesce(_app.full_name, ''))) > 0) THEN
    _missing := _missing || 'full_name';
  END IF;
  IF NOT (length(trim(coalesce(_app.professional_title, ''))) > 0) THEN
    _missing := _missing || 'professional_title';
  END IF;
  IF NOT (
    length(trim(coalesce(_app.license_type, ''))) > 0
    OR length(trim(coalesce(_prof.accreditation_body, ''))) > 0
  ) THEN
    _missing := _missing || 'license_type';
  END IF;
  IF NOT (
    length(trim(coalesce(_app.license_number, ''))) > 0
    OR length(trim(coalesce(_prof.accreditation_number, ''))) > 0
  ) THEN
    _missing := _missing || 'license_number';
  END IF;
  IF NOT (length(trim(coalesce(_app.government_id_url, ''))) > 0) THEN
    _missing := _missing || 'government_id';
  END IF;
  IF NOT (_app.years_experience IS NOT NULL OR _prof.public_years_experience IS NOT NULL) THEN
    _missing := _missing || 'years_experience';
  END IF;
  IF NOT (
    length(trim(coalesce(_app.bio, ''))) >= 50
    OR length(trim(coalesce(_prof.public_bio, ''))) >= 50
  ) THEN
    _missing := _missing || 'bio';
  END IF;
  IF NOT (
    (_app.specialties IS NOT NULL AND array_length(array_remove(_app.specialties, NULL), 1) > 0)
    OR (_prof.public_focus_areas IS NOT NULL AND array_length(array_remove(_prof.public_focus_areas, NULL), 1) > 0)
  ) THEN
    _missing := _missing || 'specialties';
  END IF;
  IF NOT (
    length(trim(coalesce(_app.headshot_url, ''))) > 0
    OR length(trim(coalesce(_prof.public_photo_url, ''))) > 0
  ) THEN
    _missing := _missing || 'headshot';
  END IF;
  IF NOT (
    (_app.languages IS NOT NULL AND array_length(array_remove(_app.languages, NULL), 1) > 0)
    OR (_prof.public_languages IS NOT NULL AND array_length(array_remove(_prof.public_languages, NULL), 1) > 0)
  ) THEN
    _missing := _missing || 'languages';
  END IF;
  IF NOT (
    length(trim(coalesce(_app.education, ''))) >= 10
    OR length(trim(coalesce(_prof.education_details, ''))) >= 10
  ) THEN
    _missing := _missing || 'education';
  END IF;
  IF NOT (length(trim(coalesce(_app.additional_certifications, ''))) >= 3) THEN
    _missing := _missing || 'training';
  END IF;
  IF NOT (length(trim(coalesce(_prof.between_session_model, ''))) > 0) THEN
    _missing := _missing || 'between_session_model';
  END IF;
  IF NOT (length(trim(coalesce(_prof.review_cadence, ''))) > 0) THEN
    _missing := _missing || 'review_cadence';
  END IF;

  IF array_length(_missing, 1) > 0 THEN
    RAISE EXCEPTION 'missing_required_fields:%', array_to_string(_missing, ',');
  END IF;

  -- Same three writes the client previously performed directly, now
  -- atomic under this one function.
  PERFORM public.admin_set_user_role(_app.user_id, 'therapist'::app_role);

  UPDATE public.profiles SET
    therapist_bio = _app.bio,
    therapist_specialties = _app.specialties,
    therapist_hourly_rate = _app.hourly_rate,
    therapist_currency = COALESCE(_app.currency, 'GBP'),
    discoverable = true,
    discoverable_status = 'approved',
    discoverable_rejection_reason = NULL
  WHERE id = _app.user_id;

  UPDATE public.therapist_applications SET
    status = 'approved',
    reviewed_at = now(),
    reviewed_by = auth.uid()
  WHERE id = _application_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_approve_therapist_application(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_approve_therapist_application(uuid) TO authenticated;
