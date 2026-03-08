
-- Allow therapists to mark resolved = true on risk flags for their active clients
-- Uses the existing therapist_can_view_client security definer function to avoid recursion
CREATE POLICY "Therapists can resolve flags for their active clients"
ON public.risk_flags
FOR UPDATE
TO authenticated
USING (
  public.therapist_can_view_client(auth.uid(), user_id)
)
WITH CHECK (
  resolved = true
  AND public.therapist_can_view_client(auth.uid(), user_id)
);
