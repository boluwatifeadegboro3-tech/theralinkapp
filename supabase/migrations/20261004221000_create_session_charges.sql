-- Lets a therapist record what they charged a client for a session, and
-- lets the client see/download their own receipt. This is self-reported
-- record-keeping only — no payment is actually collected or processed
-- through the platform.
CREATE TABLE public.session_charges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL,
  session_request_id uuid REFERENCES public.session_requests(id) ON DELETE SET NULL,
  session_date date NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'usd',
  cpt_code text,
  diagnosis_code text,
  paid_status text NOT NULL DEFAULT 'unpaid' CHECK (paid_status IN ('unpaid', 'paid', 'waived')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.session_charges ENABLE ROW LEVEL SECURITY;

-- Therapist owns and manages their own charge records.
CREATE POLICY "Therapists manage their own session charges"
  ON public.session_charges
  FOR ALL
  TO authenticated
  USING (therapist_id = auth.uid())
  WITH CHECK (therapist_id = auth.uid());

-- The client needs to be able to see (and download a receipt for) what
-- they were charged — unlike therapist_session_notes, this table is read
-- by both sides.
CREATE POLICY "Clients view their own session charges"
  ON public.session_charges
  FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

CREATE INDEX session_charges_therapist_id_idx ON public.session_charges (therapist_id);
CREATE INDEX session_charges_client_id_idx ON public.session_charges (client_id);
