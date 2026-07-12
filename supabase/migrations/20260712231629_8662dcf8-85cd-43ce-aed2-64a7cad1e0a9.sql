
CREATE TABLE public.client_therapist_invites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  therapist_email TEXT NOT NULL,
  therapist_name TEXT,
  note TEXT,
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  accepted_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX idx_cti_client ON public.client_therapist_invites(client_user_id);
CREATE INDEX idx_cti_email ON public.client_therapist_invites(lower(therapist_email));

GRANT SELECT, INSERT, UPDATE ON public.client_therapist_invites TO authenticated;
GRANT ALL ON public.client_therapist_invites TO service_role;

ALTER TABLE public.client_therapist_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view their own therapist invites"
  ON public.client_therapist_invites FOR SELECT
  TO authenticated
  USING (auth.uid() = client_user_id);

CREATE POLICY "Clients can create their own therapist invites"
  ON public.client_therapist_invites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = client_user_id);

CREATE POLICY "Clients can update their own therapist invites"
  ON public.client_therapist_invites FOR UPDATE
  TO authenticated
  USING (auth.uid() = client_user_id)
  WITH CHECK (auth.uid() = client_user_id);
