
CREATE TABLE public.therapist_oauth_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('google', 'zoom')),
  access_token text NOT NULL,
  refresh_token text,
  expires_at timestamptz,
  scope text,
  account_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (therapist_user_id, provider)
);

GRANT SELECT, DELETE ON public.therapist_oauth_connections TO authenticated;
GRANT ALL ON public.therapist_oauth_connections TO service_role;

ALTER TABLE public.therapist_oauth_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists view own oauth connections"
  ON public.therapist_oauth_connections FOR SELECT
  TO authenticated
  USING (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists delete own oauth connections"
  ON public.therapist_oauth_connections FOR DELETE
  TO authenticated
  USING (auth.uid() = therapist_user_id);

CREATE TRIGGER update_therapist_oauth_connections_updated_at
  BEFORE UPDATE ON public.therapist_oauth_connections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
