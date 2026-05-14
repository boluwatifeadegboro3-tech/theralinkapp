
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS discoverable boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS discoverable_status text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS public_bio text,
  ADD COLUMN IF NOT EXISTS public_region text,
  ADD COLUMN IF NOT EXISTS public_modality text,
  ADD COLUMN IF NOT EXISTS public_languages text[] NOT NULL DEFAULT '{}';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_discoverable_status_check') THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_discoverable_status_check
      CHECK (discoverable_status IN ('none','pending','approved','rejected'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.get_discoverable_therapists()
RETURNS TABLE (
  id uuid,
  nickname text,
  public_bio text,
  public_region text,
  public_modality text,
  public_languages text[],
  therapist_avatar_url text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT p.id, p.nickname, p.public_bio, p.public_region,
         p.public_modality, p.public_languages, p.therapist_avatar_url
  FROM public.profiles p
  WHERE p.discoverable = true AND p.discoverable_status = 'approved'
  ORDER BY p.nickname NULLS LAST
$$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.public_session_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requester_name text NOT NULL CHECK (char_length(requester_name) BETWEEN 1 AND 120),
  requester_email text NOT NULL CHECK (char_length(requester_email) BETWEEN 3 AND 254),
  context text CHECK (context IS NULL OR char_length(context) <= 1000),
  preferred_times text CHECK (preferred_times IS NULL OR char_length(preferred_times) <= 300),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','accepted','declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.public_session_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a public session request"
  ON public.public_session_requests
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles pr
      WHERE pr.id = therapist_user_id
        AND pr.discoverable = true
        AND pr.discoverable_status = 'approved'
    )
  );

CREATE POLICY "Therapist can view own public requests"
  ON public.public_session_requests FOR SELECT TO authenticated
  USING (therapist_user_id = auth.uid());

CREATE POLICY "Therapist can update own public requests"
  ON public.public_session_requests FOR UPDATE TO authenticated
  USING (therapist_user_id = auth.uid())
  WITH CHECK (therapist_user_id = auth.uid());

CREATE POLICY "Admins can view all public session requests"
  ON public.public_session_requests FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_public_session_requests_updated_at
  BEFORE UPDATE ON public.public_session_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_public_session_requests_therapist
  ON public.public_session_requests(therapist_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_discoverable
  ON public.profiles(discoverable_status) WHERE discoverable = true;
