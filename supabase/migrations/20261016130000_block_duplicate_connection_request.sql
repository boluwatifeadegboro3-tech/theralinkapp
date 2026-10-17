-- client_requests already has a unique index preventing two simultaneous
-- *pending* requests from the same client to the same therapist
-- (client_requests_unique_pending, added in 20260712045616), but nothing
-- stopped a client from sending a brand new request to a therapist they
-- are already actively connected to (therapist_clients.status = 'active').
-- The marketplace/profile pages hide the "Request" button for an already-
-- connected therapist, but that's client-side state seeded once on mount —
-- a stale tab, a second device, or a direct API call could still slip a
-- duplicate request through, landing the therapist a confusing "new
-- connection request" notification from someone they already work with.
DROP POLICY IF EXISTS "Clients can create their own requests" ON public.client_requests;
CREATE POLICY "Clients can create their own requests"
  ON public.client_requests FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = client_user_id
    AND status = 'pending'
    AND NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = client_requests.client_user_id
        AND tc.therapist_user_id = client_requests.therapist_user_id
        AND tc.status = 'active'
    )
  );
