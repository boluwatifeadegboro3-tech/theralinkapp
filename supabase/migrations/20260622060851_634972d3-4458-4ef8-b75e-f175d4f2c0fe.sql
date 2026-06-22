
DROP POLICY IF EXISTS "Clients can update own connection status" ON public.therapist_clients;

CREATE POLICY "Clients can update own connection status"
ON public.therapist_clients
FOR UPDATE
TO authenticated
USING (auth.uid() = client_user_id)
WITH CHECK (
  auth.uid() = client_user_id
  AND therapist_user_id = (SELECT tc.therapist_user_id FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND client_user_id    = (SELECT tc.client_user_id    FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND status            IS NOT DISTINCT FROM (SELECT tc.status            FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND is_locked_by_billing IS NOT DISTINCT FROM (SELECT tc.is_locked_by_billing FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND messaging_disabled IS NOT DISTINCT FROM (SELECT tc.messaging_disabled FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND is_demo            IS NOT DISTINCT FROM (SELECT tc.is_demo            FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND settings           IS NOT DISTINCT FROM (SELECT tc.settings           FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND external_client_id IS NOT DISTINCT FROM (SELECT tc.external_client_id FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND invited_at         IS NOT DISTINCT FROM (SELECT tc.invited_at         FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
  AND created_at         IS NOT DISTINCT FROM (SELECT tc.created_at         FROM public.therapist_clients tc WHERE tc.id = therapist_clients.id)
);
