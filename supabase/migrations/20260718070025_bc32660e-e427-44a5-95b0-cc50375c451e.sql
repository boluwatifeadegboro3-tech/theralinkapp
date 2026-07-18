DROP POLICY IF EXISTS "Invited users can view their invitations" ON public.client_invitations;

CREATE POLICY "Invited users can view their invitations"
  ON public.client_invitations FOR SELECT
  TO authenticated
  USING (invited_user_id = auth.uid());