-- Enable citext for case-insensitive email uniqueness
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE public.early_access_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email citext NOT NULL UNIQUE,
  role text CHECK (role IN ('therapist', 'client', 'other')),
  source text,
  locale text,
  user_agent text,
  notified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.early_access_signups ENABLE ROW LEVEL SECURITY;

-- Anyone (anon + authenticated) can insert
CREATE POLICY "Anyone can submit early access signup"
ON public.early_access_signups
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only admins can view
CREATE POLICY "Admins can view all early access signups"
ON public.early_access_signups
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_early_access_signups_created_at ON public.early_access_signups(created_at DESC);