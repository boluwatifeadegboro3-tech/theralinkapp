
-- public_session_requests: tighten INSERT to require sane input and re-confirm
-- therapist is discoverable+approved. Anonymous prospects still allowed.
DROP POLICY IF EXISTS "Anyone can submit a public session request" ON public.public_session_requests;
CREATE POLICY "Anyone can submit a public session request"
ON public.public_session_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  requester_email IS NOT NULL
  AND length(requester_email) BETWEEN 5 AND 254
  AND requester_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND requester_name IS NOT NULL
  AND length(requester_name) BETWEEN 1 AND 120
  AND (context IS NULL OR length(context) <= 2000)
  AND (preferred_times IS NULL OR length(preferred_times) <= 500)
  AND EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.id = public_session_requests.therapist_user_id
      AND pr.discoverable = true
      AND pr.discoverable_status = 'approved'
  )
);

-- Explicitly block DELETE for everyone (only service_role bypasses RLS).
DROP POLICY IF EXISTS "Block client deletes on public_session_requests" ON public.public_session_requests;
CREATE POLICY "Block client deletes on public_session_requests"
ON public.public_session_requests
FOR DELETE
TO anon, authenticated
USING (false);

-- user_achievements: explicitly block all client-side writes. Achievements may
-- only be granted by server-side code running as service_role.
DROP POLICY IF EXISTS "Block client inserts on user_achievements" ON public.user_achievements;
CREATE POLICY "Block client inserts on user_achievements"
ON public.user_achievements
FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "Block client updates on user_achievements" ON public.user_achievements;
CREATE POLICY "Block client updates on user_achievements"
ON public.user_achievements
FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Block client deletes on user_achievements" ON public.user_achievements;
CREATE POLICY "Block client deletes on user_achievements"
ON public.user_achievements
FOR DELETE
TO anon, authenticated
USING (false);
