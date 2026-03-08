
-- Create session_slot_proposals table
CREATE TABLE public.session_slot_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id uuid NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  proposed_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  accepted_slot_index integer,
  message text,
  duration_minutes integer NOT NULL DEFAULT 50,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  slot_1 timestamptz NOT NULL,
  slot_2 timestamptz,
  slot_3 timestamptz
);

ALTER TABLE public.session_slot_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists can insert proposals for their clients"
  ON public.session_slot_proposals
  FOR INSERT
  WITH CHECK (
    therapist_client_id IN (
      SELECT id FROM public.therapist_clients WHERE therapist_user_id = auth.uid()
    )
  );

CREATE POLICY "Therapists can view their own proposals"
  ON public.session_slot_proposals
  FOR SELECT
  USING (
    therapist_client_id IN (
      SELECT id FROM public.therapist_clients WHERE therapist_user_id = auth.uid()
    )
  );

CREATE POLICY "Therapists can update their own proposals"
  ON public.session_slot_proposals
  FOR UPDATE
  USING (
    therapist_client_id IN (
      SELECT id FROM public.therapist_clients WHERE therapist_user_id = auth.uid()
    )
  );

CREATE POLICY "Clients can view proposals for their connections"
  ON public.session_slot_proposals
  FOR SELECT
  USING (
    therapist_client_id IN (
      SELECT id FROM public.therapist_clients WHERE client_user_id = auth.uid()
    )
  );

CREATE POLICY "Clients can update proposals for their connections"
  ON public.session_slot_proposals
  FOR UPDATE
  USING (
    therapist_client_id IN (
      SELECT id FROM public.therapist_clients WHERE client_user_id = auth.uid()
    )
  );

CREATE INDEX idx_session_slot_proposals_tc_id ON public.session_slot_proposals(therapist_client_id);
CREATE INDEX idx_session_slot_proposals_status ON public.session_slot_proposals(status);
