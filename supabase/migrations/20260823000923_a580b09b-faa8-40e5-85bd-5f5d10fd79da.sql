DROP VIEW IF EXISTS public.therapist_profiles_public;
CREATE VIEW public.therapist_profiles_public
WITH (security_invoker = true) AS
 SELECT id,
    nickname,
    therapist_bio,
    therapist_specialties,
    therapist_hourly_rate,
    therapist_currency,
    therapist_available,
    therapist_verified,
    therapist_avatar_url,
    therapist_modalities,
    therapist_how_i_work,
    therapist_fees_note,
    public_session_format,
    COALESCE(free_consultation, false) AS free_consultation,
    COALESCE(lgbtq_affirming, false) AS lgbtq_affirming
   FROM profiles p
  WHERE therapist_available = true;
GRANT SELECT ON public.therapist_profiles_public TO anon, authenticated;
GRANT ALL ON public.therapist_profiles_public TO service_role;