
-- circle_members: force waitlist status for regular users
DROP POLICY IF EXISTS "Users can join circles" ON public.circle_members;
CREATE POLICY "Users can join circles"
ON public.circle_members
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND (
    status = 'waitlist'
    OR has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'moderator'::app_role)
  )
);

-- moderator_sessions: therapists can only insert pending
DROP POLICY IF EXISTS "Therapists can insert own sessions" ON public.moderator_sessions;
CREATE POLICY "Therapists can insert own sessions"
ON public.moderator_sessions
FOR INSERT
WITH CHECK (
  auth.uid() = therapist_user_id
  AND status = 'pending'
);

-- session_requests: clients can only create pending
DROP POLICY IF EXISTS "Clients can create session requests" ON public.session_requests;
CREATE POLICY "Clients can create session requests"
ON public.session_requests
FOR INSERT
WITH CHECK (
  auth.uid() = requested_by
  AND status = 'pending'
  AND EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = session_requests.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
);
