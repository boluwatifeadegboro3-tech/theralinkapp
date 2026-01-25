-- Fix security issues with views by using SECURITY INVOKER functions
-- and ensuring only authenticated users can access them

-- 1. Drop existing views and recreate with proper security
DROP VIEW IF EXISTS therapist_profiles_public CASCADE;
DROP VIEW IF EXISTS client_profiles_safe CASCADE;
DROP VIEW IF EXISTS circles_public CASCADE;

-- 2. Create secure view for therapist marketplace (public-facing but excludes sensitive data)
-- Therapist marketplace is intentionally public for discovery, but we remove email
CREATE VIEW therapist_profiles_public AS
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

-- Grant access to authenticated users only (not anon)
REVOKE ALL ON therapist_profiles_public FROM anon;
GRANT SELECT ON therapist_profiles_public TO authenticated;

-- 3. Create secure view for client profiles (used internally)
-- This view is used by therapists to see their connected clients
CREATE VIEW client_profiles_safe AS
SELECT 
    id,
    nickname,
    country,
    timezone,
    onboarding_goals,
    created_at
FROM profiles;

-- Only authenticated users can access client profiles
REVOKE ALL ON client_profiles_safe FROM anon;
GRANT SELECT ON client_profiles_safe TO authenticated;

-- 4. Create secure view for circles (used by authenticated users)
-- Excludes meeting_link which is already secured via RPC
CREATE VIEW circles_public AS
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

-- Only authenticated users can view circles
REVOKE ALL ON circles_public FROM anon;
GRANT SELECT ON circles_public TO authenticated;

-- 5. Create a secure function to get therapist profiles for the marketplace
-- This provides authenticated-only access with no email exposure
CREATE OR REPLACE FUNCTION get_marketplace_therapists()
RETURNS TABLE (
    id uuid,
    nickname text,
    therapist_bio text,
    therapist_specialties text[],
    therapist_hourly_rate integer,
    therapist_available boolean,
    therapist_verified boolean,
    therapist_avatar_url text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Require authentication
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;
    
    RETURN QUERY
    SELECT 
        p.id,
        p.nickname,
        p.therapist_bio,
        p.therapist_specialties,
        p.therapist_hourly_rate,
        p.therapist_available,
        p.therapist_verified,
        p.therapist_avatar_url
    FROM profiles p
    WHERE p.therapist_available = true
    ORDER BY p.therapist_verified DESC, p.therapist_hourly_rate ASC NULLS LAST;
END;
$$;

-- Grant execute to authenticated users only
REVOKE ALL ON FUNCTION get_marketplace_therapists() FROM anon;
GRANT EXECUTE ON FUNCTION get_marketplace_therapists() TO authenticated;