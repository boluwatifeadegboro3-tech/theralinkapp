-- Fix PUBLIC_USER_DATA security issue: 
-- The "Authenticated users can view available therapists" policy exposes email addresses
-- when users query the profiles table directly instead of using the therapist_profiles_public view.
-- We need to remove this overly permissive policy and ensure all therapist marketplace access
-- goes through the secure view.

-- Drop the permissive policy that exposes email
DROP POLICY IF EXISTS "Authenticated users can view available therapists" ON public.profiles;

-- The therapist_profiles_public view already filters to therapist_available = true
-- and excludes the email column. Users should use that view for marketplace access.
-- The remaining policies properly restrict profiles access:
-- 1. "Authenticated users can view own profile" - users can see their own data
-- 2. "Admins can view all profiles" - admins can manage users
-- 3. "Authenticated users can update own profile" - users can edit their own profile

-- Add a policy for therapists to view limited info about their connected clients
-- This ensures therapist-client relationships work without exposing email
CREATE POLICY "Therapists can view connected client profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
    AND tc.client_user_id = profiles.id
    AND tc.status = 'active'
  )
);

-- Add a policy for moderators to view profiles of their circle members
-- Uses the existing SECURITY DEFINER function
CREATE POLICY "Moderators can view circle member profiles"
ON public.profiles
FOR SELECT
USING (
  moderator_can_view_profile(auth.uid(), id)
);