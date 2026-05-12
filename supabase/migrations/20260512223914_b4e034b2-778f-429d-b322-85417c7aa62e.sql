DROP VIEW IF EXISTS public.therapist_profiles_public CASCADE;

CREATE VIEW public.therapist_profiles_public
WITH (security_barrier = true, security_invoker = on) AS
SELECT
  p.id,
  p.nickname,
  p.therapist_bio,
  p.therapist_specialties,
  p.therapist_available,
  p.therapist_verified,
  p.therapist_hourly_rate,
  p.therapist_avatar_url,
  p.therapist_currency
FROM public.profiles p
WHERE p.therapist_verified = true
  AND p.therapist_bio IS NOT NULL
  AND length(btrim(p.therapist_bio)) > 0;

REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC;
REVOKE ALL ON public.therapist_profiles_public FROM anon;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

COMMENT ON VIEW public.therapist_profiles_public IS 'Marketplace view: all verified therapists with a bio. Availability is shown via therapist_available, not filtered.';