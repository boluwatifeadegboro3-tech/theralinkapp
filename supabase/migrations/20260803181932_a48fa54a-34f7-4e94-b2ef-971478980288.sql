CREATE OR REPLACE VIEW public.therapist_profiles_public AS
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
    COALESCE(lgbtq_affirming, false) AS lgbtq_affirming
   FROM profiles p
  WHERE therapist_available = true;