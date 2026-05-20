ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_focus_areas text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS public_session_format text NOT NULL DEFAULT 'both',
  ADD COLUMN IF NOT EXISTS public_accepting_clients boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS discoverability_intro_dismissed_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_public_session_format_check') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_public_session_format_check
      CHECK (public_session_format IN ('in_person','online','both'));
  END IF;
END $$;

DROP FUNCTION IF EXISTS public.get_discoverable_therapists();
CREATE FUNCTION public.get_discoverable_therapists()
RETURNS TABLE(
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
  public_accepting_clients boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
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
    p.public_accepting_clients
  FROM public.profiles p
  WHERE p.discoverable = true AND p.discoverable_status = 'approved'
  ORDER BY p.public_display_name NULLS LAST, p.nickname NULLS LAST
$$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated;