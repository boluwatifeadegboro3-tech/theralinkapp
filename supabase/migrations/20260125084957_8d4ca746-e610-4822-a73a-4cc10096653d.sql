-- Fix: Convert SECURITY DEFINER view to SECURITY INVOKER (default)
-- The client_profiles_safe view should use the caller's permissions, not owner's

DROP VIEW IF EXISTS public.client_profiles_safe;

-- Recreate as SECURITY INVOKER (which is the default, but being explicit)
CREATE VIEW public.client_profiles_safe 
WITH (security_invoker = true)
AS
SELECT 
  id,
  nickname,
  country,
  timezone,
  onboarding_goals,
  created_at
FROM public.profiles;

-- Grant access to authenticated users
GRANT SELECT ON public.client_profiles_safe TO authenticated;