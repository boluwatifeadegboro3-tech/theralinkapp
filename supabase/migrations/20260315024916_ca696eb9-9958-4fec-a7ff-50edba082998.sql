
-- Recreate the therapist_profiles_public view with therapist_currency included
CREATE OR REPLACE VIEW public.therapist_profiles_public AS
SELECT
  id,
  nickname,
  therapist_bio,
  therapist_specialties,
  therapist_available,
  therapist_verified,
  therapist_hourly_rate,
  therapist_avatar_url,
  therapist_currency
FROM profiles p
WHERE therapist_available = true;
