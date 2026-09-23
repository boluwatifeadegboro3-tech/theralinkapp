-- Therapists may no longer edit their own plan row; only Stripe (service role) and admins write it.
DROP POLICY IF EXISTS "Therapists can update own subscription" ON public.therapist_subscriptions;

-- Early access signups: anonymous submissions must contain a plausible email and nothing else.
DROP POLICY IF EXISTS "Anonymous visitors can submit early access signup" ON public.early_access_signups;
CREATE POLICY "Anonymous visitors can submit early access signup"
ON public.early_access_signups
FOR INSERT
TO anon
WITH CHECK (
  email IS NOT NULL
  AND length(email) BETWEEN 5 AND 254
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
);

-- Internal catalogue tables are only needed once someone is signed in.
REVOKE SELECT ON public.tracks FROM anon;
REVOKE SELECT ON public.track_tools FROM anon;
REVOKE SELECT ON public.achievements FROM anon;
REVOKE SELECT ON public.weekly_challenges FROM anon;

DROP POLICY IF EXISTS "Everyone can view tracks" ON public.tracks;
CREATE POLICY "Signed-in users can view tracks" ON public.tracks FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone can view track tools" ON public.track_tools;
CREATE POLICY "Signed-in users can view track tools" ON public.track_tools FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone can view achievements" ON public.achievements;
CREATE POLICY "Signed-in users can view achievements" ON public.achievements FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Everyone can view weekly challenges" ON public.weekly_challenges;
CREATE POLICY "Signed-in users can view weekly challenges" ON public.weekly_challenges FOR SELECT TO authenticated USING (true);