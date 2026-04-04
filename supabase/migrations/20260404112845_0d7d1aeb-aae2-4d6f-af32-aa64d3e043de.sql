CREATE OR REPLACE VIEW public.therapist_profiles_public
WITH (security_invoker=on) AS
SELECT id, nickname, therapist_bio, therapist_specialties,
       therapist_available, therapist_verified, therapist_hourly_rate,
       therapist_avatar_url, therapist_currency
FROM profiles
WHERE therapist_bio IS NOT NULL;