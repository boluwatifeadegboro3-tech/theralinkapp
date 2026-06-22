CREATE POLICY "Therapists can view risk flags for their active clients"
ON public.risk_flags FOR SELECT
USING (therapist_can_view_client(auth.uid(), user_id));