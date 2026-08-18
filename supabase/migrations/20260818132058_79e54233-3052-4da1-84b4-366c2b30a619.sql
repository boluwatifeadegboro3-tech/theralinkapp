CREATE POLICY "Clients can disconnect from their therapist"
ON public.therapist_clients
FOR UPDATE
TO authenticated
USING (auth.uid() = client_user_id)
WITH CHECK (auth.uid() = client_user_id AND status = 'ended');