
-- New optional therapist profile fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS intro_video_url TEXT,
  ADD COLUMN IF NOT EXISTS profile_banner_url TEXT,
  ADD COLUMN IF NOT EXISTS practice_website TEXT,
  ADD COLUMN IF NOT EXISTS office_address TEXT,
  ADD COLUMN IF NOT EXISTS insurance_accepted TEXT[],
  ADD COLUMN IF NOT EXISTS sliding_scale BOOLEAN,
  ADD COLUMN IF NOT EXISTS session_length_minutes INTEGER,
  ADD COLUMN IF NOT EXISTS cancellation_policy TEXT,
  ADD COLUMN IF NOT EXISTS evening_weekend_availability BOOLEAN,
  ADD COLUMN IF NOT EXISTS accessibility_info TEXT,
  ADD COLUMN IF NOT EXISTS welcome_message TEXT,
  ADD COLUMN IF NOT EXISTS first_session_expectations TEXT,
  ADD COLUMN IF NOT EXISTS treatment_philosophy TEXT,
  ADD COLUMN IF NOT EXISTS avg_response_time TEXT,
  ADD COLUMN IF NOT EXISTS free_consultation BOOLEAN,
  ADD COLUMN IF NOT EXISTS lgbtq_affirming BOOLEAN,
  ADD COLUMN IF NOT EXISTS faith_based BOOLEAN,
  ADD COLUMN IF NOT EXISTS cultural_expertise TEXT[],
  ADD COLUMN IF NOT EXISTS social_links JSONB,
  ADD COLUMN IF NOT EXISTS additional_certifications TEXT[],
  ADD COLUMN IF NOT EXISTS professional_memberships TEXT[],
  ADD COLUMN IF NOT EXISTS education_details TEXT;

-- Re-verification trigger: any edit to a verified field on an approved credential resets it to pending.
CREATE OR REPLACE FUNCTION public.trigger_credential_reverification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status = 'approved' AND (
        NEW.license_number IS DISTINCT FROM OLD.license_number
     OR NEW.licensing_body IS DISTINCT FROM OLD.licensing_body
     OR NEW.government_id_url IS DISTINCT FROM OLD.government_id_url
     OR NEW.years_licensed IS DISTINCT FROM OLD.years_licensed
  ) THEN
    NEW.status := 'pending';
    NEW.reverification_requested_at := now();
  END IF;
  RETURN NEW;
END;
$$;

-- Add reverification timestamp column if not present
ALTER TABLE public.therapist_credentials
  ADD COLUMN IF NOT EXISTS reverification_requested_at TIMESTAMPTZ;

DROP TRIGGER IF EXISTS therapist_credentials_reverification ON public.therapist_credentials;
CREATE TRIGGER therapist_credentials_reverification
  BEFORE UPDATE ON public.therapist_credentials
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_credential_reverification();
