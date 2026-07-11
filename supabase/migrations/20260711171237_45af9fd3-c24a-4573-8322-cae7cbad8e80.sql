CREATE POLICY "Users can resubmit own rejected applications"
ON public.therapist_applications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND status = 'rejected')
WITH CHECK (auth.uid() = user_id AND status = 'pending');