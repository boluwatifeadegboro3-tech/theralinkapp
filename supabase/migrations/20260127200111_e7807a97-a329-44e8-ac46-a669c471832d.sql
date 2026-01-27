-- Drop the problematic policy that exposes full profiles (including email) to therapists
DROP POLICY IF EXISTS "Therapists can view limited client profiles" ON public.profiles;

-- Create a stricter policy that only allows users to view their own profile
-- Therapists must use get_client_profile_for_therapist() or client_profiles_safe view
CREATE POLICY "Users can view own profile only"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Drop and recreate admin policy to be more explicit
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Admins should use secure functions for profile access, not direct table access
-- This policy is intentionally restrictive - admins use admin_view_user_checkins pattern
CREATE POLICY "Admins can view profiles for support"
ON public.profiles
FOR SELECT
USING (
    auth.uid() = id 
    OR has_role(auth.uid(), 'admin')
);

-- Add comment explaining the security model
COMMENT ON TABLE public.profiles IS 'User profiles with sensitive email field. Direct SELECT restricted to own profile or admin. Therapists MUST use get_client_profile_for_therapist() or client_profiles_safe view which excludes email.';