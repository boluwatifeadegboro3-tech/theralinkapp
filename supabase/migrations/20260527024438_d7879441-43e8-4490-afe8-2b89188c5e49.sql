DROP POLICY IF EXISTS "Anyone can view therapist reviews" ON public.therapist_reviews;
CREATE POLICY "Authenticated users can view therapist reviews"
ON public.therapist_reviews
FOR SELECT
TO authenticated
USING (true);

REVOKE SELECT ON public.therapist_reviews FROM anon;

CREATE POLICY "Service role manages rate limits"
ON public.rate_limit
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);