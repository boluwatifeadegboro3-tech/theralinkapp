-- Allow clients to request connections to therapists
CREATE POLICY "Clients can request connection to therapists"
ON public.therapist_clients
FOR INSERT
WITH CHECK (
  auth.uid() = client_user_id 
  AND status = 'pending'
);