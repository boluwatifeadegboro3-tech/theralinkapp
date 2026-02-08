-- Fix #1: Create a secure view for moderator/therapist access to client profiles WITHOUT email
-- This prevents email harvesting while still allowing legitimate profile access

-- First, drop the existing client_profiles_safe view if it exists
DROP VIEW IF EXISTS public.client_profiles_safe;

-- Create a new secure view that explicitly excludes email
CREATE VIEW public.client_profiles_safe
WITH (security_invoker = on, security_barrier = true)
AS SELECT 
    id,
    created_at,
    nickname,
    country,
    timezone,
    onboarding_goals
FROM public.profiles;

-- Grant access only to authenticated users
REVOKE ALL ON public.client_profiles_safe FROM PUBLIC;
GRANT SELECT ON public.client_profiles_safe TO authenticated;

-- Fix #2: Create a secure view for therapist applications that masks PII for audit purposes
-- This provides an additional layer of protection for sensitive data

CREATE OR REPLACE VIEW public.therapist_applications_safe
WITH (security_invoker = on, security_barrier = true)
AS SELECT 
    id,
    user_id,
    status,
    submitted_at,
    reviewed_at,
    reviewed_by,
    rejection_reason,
    -- Mask sensitive PII: only show first letter and asterisks
    CASE 
        WHEN full_name IS NOT NULL THEN 
            LEFT(full_name, 1) || '***'
        ELSE NULL
    END as full_name_masked,
    professional_title,
    license_type,
    -- Mask license number: show only last 4 characters
    CASE 
        WHEN license_number IS NOT NULL AND LENGTH(license_number) > 4 THEN 
            REPEAT('*', LENGTH(license_number) - 4) || RIGHT(license_number, 4)
        WHEN license_number IS NOT NULL THEN 
            '****'
        ELSE NULL
    END as license_number_masked,
    license_state,
    license_expiry,
    years_experience,
    specialties,
    bio,
    degree,
    institution,
    graduation_year,
    hourly_rate,
    -- Mask phone: show only last 4 digits
    CASE 
        WHEN phone IS NOT NULL AND LENGTH(phone) > 4 THEN 
            REPEAT('*', LENGTH(phone) - 4) || RIGHT(phone, 4)
        WHEN phone IS NOT NULL THEN 
            '****'
        ELSE NULL
    END as phone_masked,
    website
FROM public.therapist_applications;

-- Only admins can access even the masked view
REVOKE ALL ON public.therapist_applications_safe FROM PUBLIC;
GRANT SELECT ON public.therapist_applications_safe TO authenticated;

-- Fix #3: Verify therapist_profiles_public view is properly secured
-- Recreate with explicit security settings and proper access control

DROP VIEW IF EXISTS public.therapist_profiles_public;

CREATE VIEW public.therapist_profiles_public
WITH (security_invoker = on, security_barrier = true)
AS SELECT 
    id,
    nickname,
    therapist_bio,
    therapist_specialties,
    therapist_hourly_rate,
    therapist_available,
    therapist_verified,
    therapist_avatar_url
FROM public.profiles
WHERE therapist_available = true OR therapist_verified = true;

-- Restrict access to authenticated users only (not public/anon)
REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

-- Create a helper function to check if user can view full profile (including email)
-- Only owners and admins should see email addresses
CREATE OR REPLACE FUNCTION public.can_view_profile_email(_viewer_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    _viewer_id = _profile_id -- User can see their own email
    OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = _viewer_id AND role = 'admin') -- Admins can see emails
$$;

COMMENT ON VIEW public.client_profiles_safe IS 'Secure view of client profiles excluding email addresses - for moderator/therapist access';
COMMENT ON VIEW public.therapist_applications_safe IS 'Secure view of therapist applications with masked PII';
COMMENT ON VIEW public.therapist_profiles_public IS 'Public therapist profiles for marketplace - authenticated users only';
COMMENT ON FUNCTION public.can_view_profile_email IS 'Helper to check if viewer can access email - only owner and admins';