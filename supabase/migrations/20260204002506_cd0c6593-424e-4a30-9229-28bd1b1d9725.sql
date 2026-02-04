-- ============================================
-- FIX: Remove email exposure from profiles table
-- ============================================

-- Drop the policy that exposes ALL profile columns (including email) when therapist_available=true
DROP POLICY IF EXISTS "Authenticated users can view available therapists" ON public.profiles;

-- ============================================
-- FIX: Secure therapist_profiles_public view access
-- ============================================

-- Views don't support RLS policies, so we use GRANT/REVOKE
-- Revoke all access from anon role (prevents anonymous scraping)
REVOKE ALL ON public.therapist_profiles_public FROM anon;

-- Ensure authenticated users can access the view
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

-- Note: The get_marketplace_therapists() function remains the recommended way
-- to access therapist directory as it:
-- 1. Requires authentication 
-- 2. Excludes email from returned data
-- 3. Only shows therapists where therapist_available=true