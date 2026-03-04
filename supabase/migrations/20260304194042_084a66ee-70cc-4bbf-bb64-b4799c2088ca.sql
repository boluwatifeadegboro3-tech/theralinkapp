-- Fix the therapist_clients INSERT policy
-- The has_role check was blocking users who are therapists in the app but lack a user_roles entry
DROP POLICY IF EXISTS "Therapists can create client invitations" ON public.therapist_clients;

CREATE POLICY "Therapists can create client invitations"
  ON public.therapist_clients
  FOR INSERT
  WITH CHECK (
    auth.uid() = therapist_user_id
    AND (
      has_role(auth.uid(), 'therapist'::app_role)
      OR has_role(auth.uid(), 'admin'::app_role)
      OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
        AND therapist_verified = true
      )
    )
  );