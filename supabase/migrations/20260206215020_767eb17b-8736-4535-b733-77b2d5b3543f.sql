-- Allow authenticated users to view available therapist profiles
-- This enables the therapist_profiles_public view to work correctly
CREATE POLICY "Authenticated users can view available therapists"
ON public.profiles FOR SELECT
TO authenticated
USING (therapist_available = true);