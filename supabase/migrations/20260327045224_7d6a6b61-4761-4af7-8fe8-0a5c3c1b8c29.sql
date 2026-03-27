-- Allow therapists to view clinical assessments of their connected clients
CREATE POLICY "Therapists can view connected client assessments"
  ON public.clinical_assessments
  FOR SELECT
  TO authenticated
  USING (therapist_can_view_client(auth.uid(), user_id));

-- Table for invite tokens (link + QR invitations)
CREATE TABLE public.therapist_invite_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL,
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  used_by uuid DEFAULT NULL,
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '7 days'),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.therapist_invite_tokens ENABLE ROW LEVEL SECURITY;

-- Therapists can manage their own tokens
CREATE POLICY "Therapists can manage own invite tokens"
  ON public.therapist_invite_tokens
  FOR ALL
  TO authenticated
  USING (auth.uid() = therapist_user_id)
  WITH CHECK (auth.uid() = therapist_user_id);

-- Anyone authenticated can read tokens (to accept invites)
CREATE POLICY "Authenticated users can read invite tokens"
  ON public.therapist_invite_tokens
  FOR SELECT
  TO authenticated
  USING (true);