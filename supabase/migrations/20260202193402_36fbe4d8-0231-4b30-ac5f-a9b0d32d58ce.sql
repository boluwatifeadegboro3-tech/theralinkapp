-- Add policy for authenticated users to view therapist profiles (for marketplace)
-- This only exposes profiles where therapist_available = true
CREATE POLICY "Authenticated users can view available therapists"
ON public.profiles
FOR SELECT
TO authenticated
USING (therapist_available = true);