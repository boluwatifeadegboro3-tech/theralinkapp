-- Fix SECURITY DEFINER view warnings by recreating views with explicit SECURITY INVOKER
-- This ensures RLS policies of the querying user are enforced

-- 1. Drop and recreate views with explicit SECURITY INVOKER
DROP VIEW IF EXISTS therapist_profiles_public CASCADE;
DROP VIEW IF EXISTS client_profiles_safe CASCADE;
DROP VIEW IF EXISTS circles_public CASCADE;

-- 2. Recreate therapist_profiles_public with SECURITY INVOKER
-- Uses authenticated user's permissions
CREATE VIEW therapist_profiles_public
WITH (security_invoker = on)
AS
SELECT 
    id,
    nickname,
    therapist_bio,
    therapist_specialties,
    therapist_hourly_rate,
    therapist_available,
    therapist_verified,
    therapist_avatar_url
FROM profiles
WHERE therapist_available = true OR therapist_verified = true;

-- Grant to authenticated only
REVOKE ALL ON therapist_profiles_public FROM anon;
GRANT SELECT ON therapist_profiles_public TO authenticated;

-- 3. Recreate client_profiles_safe with SECURITY INVOKER
CREATE VIEW client_profiles_safe
WITH (security_invoker = on)
AS
SELECT 
    id,
    nickname,
    country,
    timezone,
    onboarding_goals,
    created_at
FROM profiles;

-- Grant to authenticated only
REVOKE ALL ON client_profiles_safe FROM anon;
GRANT SELECT ON client_profiles_safe TO authenticated;

-- 4. Recreate circles_public with SECURITY INVOKER
CREATE VIEW circles_public
WITH (security_invoker = on)
AS
SELECT 
    id,
    title,
    topic,
    description,
    timezone,
    schedule_text,
    max_size,
    moderator_user_id,
    created_at,
    agenda_template_id,
    circle_label,
    day_of_week,
    start_time
FROM circles;

-- Grant to authenticated only
REVOKE ALL ON circles_public FROM anon;
GRANT SELECT ON circles_public TO authenticated;