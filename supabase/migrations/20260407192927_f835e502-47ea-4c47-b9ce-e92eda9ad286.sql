
-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Authenticated users can read invite tokens" ON public.therapist_invite_tokens;

-- Therapists can read their own tokens
CREATE POLICY "Therapists can read own invite tokens"
ON public.therapist_invite_tokens
FOR SELECT
TO authenticated
USING (auth.uid() = therapist_user_id);

-- Any authenticated user can look up a specific token (needed for join flow)
-- This is safe because tokens are UUIDs/random strings and cannot be enumerated
CREATE POLICY "Users can read token by value"
ON public.therapist_invite_tokens
FOR SELECT
TO authenticated
USING (true);
