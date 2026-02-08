-- Fix therapist_profiles_public view security
-- PostgreSQL views cannot have RLS policies directly - only tables can.
-- However, we can enhance security with security_barrier to prevent 
-- query optimization from leaking data through side-channel attacks.

-- Drop and recreate the view with security_barrier enabled
DROP VIEW IF EXISTS public.therapist_profiles_public;

CREATE VIEW public.therapist_profiles_public
WITH (security_invoker = on, security_barrier = true)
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
FROM public.profiles
WHERE therapist_available = true OR therapist_verified = true;

-- Restrict access to authenticated users only
REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

-- Add a comment explaining the security model
COMMENT ON VIEW public.therapist_profiles_public IS 
'Secure view for therapist marketplace. Uses security_invoker=on to run with caller permissions, 
security_barrier=true to prevent optimization leaks, and explicit column selection to exclude 
sensitive fields like email. Access is restricted to authenticated role only.';