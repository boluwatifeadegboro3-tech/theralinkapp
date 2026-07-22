
-- 1. Relax therapist_credentials INSERT/UPDATE so any authenticated user can submit their OWN review row.
DROP POLICY IF EXISTS "Therapists can insert own credentials" ON public.therapist_credentials;
CREATE POLICY "Therapists can insert own credentials"
  ON public.therapist_credentials
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = therapist_user_id);

DROP POLICY IF EXISTS "Therapists can update own credentials" ON public.therapist_credentials;
CREATE POLICY "Therapists can update own credentials"
  ON public.therapist_credentials
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = therapist_user_id AND status <> 'approved')
  WITH CHECK (auth.uid() = therapist_user_id);

-- 2. Add new profile columns (optional, all safe to leave null)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_client_types text[],
  ADD COLUMN IF NOT EXISTS public_what_to_expect text,
  ADD COLUMN IF NOT EXISTS public_style_descriptors text[],
  ADD COLUMN IF NOT EXISTS public_good_fit_if text[],
  ADD COLUMN IF NOT EXISTS public_city text,
  ADD COLUMN IF NOT EXISTS public_country text,
  ADD COLUMN IF NOT EXISTS availability_windows jsonb;

-- 3. Extend discoverable therapists RPC with the new fields (drop first — return signature changes)
DROP FUNCTION IF EXISTS public.get_discoverable_therapists();
CREATE OR REPLACE FUNCTION public.get_discoverable_therapists()
RETURNS TABLE (
  id uuid,
  nickname text,
  public_bio text,
  public_region text,
  public_modality text,
  public_languages text[],
  therapist_avatar_url text,
  public_photo_url text,
  public_display_name text,
  accreditation_body text,
  accreditation_number text,
  public_focus_areas text[],
  public_session_format text,
  public_accepting_clients boolean,
  public_client_types text[],
  public_qualifications text[],
  public_what_to_expect text,
  public_style_descriptors text[],
  public_good_fit_if text[],
  public_years_experience integer,
  public_city text,
  public_country text,
  response_time_hours integer,
  availability_windows jsonb,
  intro_video_url text,
  session_formats text[],
  therapist_modalities text[],
  therapist_specialties text[],
  professional_title text,
  session_length_minutes integer,
  timezone text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    COALESCE(p.public_display_name, p.nickname) AS nickname,
    p.public_bio,
    p.public_region,
    p.public_modality,
    p.public_languages,
    p.therapist_avatar_url,
    p.public_photo_url,
    p.public_display_name,
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_body ELSE NULL END,
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_number ELSE NULL END,
    p.public_focus_areas,
    p.public_session_format,
    p.public_accepting_clients,
    p.public_client_types,
    p.public_qualifications,
    p.public_what_to_expect,
    p.public_style_descriptors,
    p.public_good_fit_if,
    p.public_years_experience,
    p.public_city,
    p.public_country,
    p.response_time_hours,
    p.availability_windows,
    p.intro_video_url,
    p.session_formats,
    p.therapist_modalities,
    p.therapist_specialties,
    p.professional_title,
    p.session_length_minutes,
    p.timezone
  FROM public.profiles p
  WHERE p.discoverable = true AND p.discoverable_status = 'approved'
  ORDER BY p.public_display_name NULLS LAST;
$$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated, service_role;
