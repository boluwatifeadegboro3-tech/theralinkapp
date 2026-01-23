-- Allow therapists to view profiles for inviting clients
-- This is needed for the email lookup when inviting a client
CREATE POLICY "Therapists can view profiles by email for invites"
ON public.profiles
FOR SELECT
USING (
  has_role(auth.uid(), 'therapist'::app_role)
);

-- Also allow therapists to view their connected clients' profiles
CREATE POLICY "Therapists can view their clients profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = auth.uid()
    AND client_user_id = profiles.id
  )
);