
-- Default accepting-new-clients ON; backfill nulls.
ALTER TABLE public.profiles ALTER COLUMN therapist_available SET DEFAULT true;
UPDATE public.profiles SET therapist_available = true WHERE therapist_available IS NULL;

-- New editable therapist fields.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS therapist_how_i_work text,
  ADD COLUMN IF NOT EXISTS therapist_fees_note text,
  ADD COLUMN IF NOT EXISTS therapist_how_i_work_pending text,
  ADD COLUMN IF NOT EXISTS therapist_fees_note_pending text,
  ADD COLUMN IF NOT EXISTS therapist_modalities_pending text[];

-- Rebuild directory view: only accepting therapists show up.
DROP VIEW IF EXISTS public.therapist_profiles_public CASCADE;
CREATE VIEW public.therapist_profiles_public
  WITH (security_invoker = true)
  AS
SELECT
  p.id,
  p.nickname,
  p.therapist_bio,
  p.therapist_specialties,
  p.therapist_hourly_rate,
  p.therapist_currency,
  p.therapist_available,
  p.therapist_verified,
  p.therapist_avatar_url,
  p.therapist_modalities,
  p.therapist_how_i_work,
  p.therapist_fees_note
FROM public.profiles p
WHERE p.therapist_available = true;

REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC, anon;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

COMMENT ON VIEW public.therapist_profiles_public IS
  'Public therapist marketplace view. Only therapists with therapist_available = true are exposed.';
