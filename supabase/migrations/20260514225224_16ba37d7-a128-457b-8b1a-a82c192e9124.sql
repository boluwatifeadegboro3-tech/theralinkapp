
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_display_name text,
  ADD COLUMN IF NOT EXISTS public_photo_url text,
  ADD COLUMN IF NOT EXISTS accreditation_body text,
  ADD COLUMN IF NOT EXISTS accreditation_number text,
  ADD COLUMN IF NOT EXISTS discoverable_show_accreditation boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS discoverable_rejection_reason text,
  ADD COLUMN IF NOT EXISTS discoverable_submitted_at timestamptz;

ALTER TABLE public.public_session_requests
  ADD COLUMN IF NOT EXISTS responded_at timestamptz,
  ADD COLUMN IF NOT EXISTS decline_reason text;

CREATE TABLE IF NOT EXISTS public.admin_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  cc_admin_on_session_requests boolean NOT NULL DEFAULT true,
  admin_email text NOT NULL DEFAULT 'info@theralinkapp.me',
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.admin_settings (id) VALUES (true) ON CONFLICT DO NOTHING;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read admin_settings" ON public.admin_settings;
CREATE POLICY "Admins read admin_settings" ON public.admin_settings
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Admins update admin_settings" ON public.admin_settings;
CREATE POLICY "Admins update admin_settings" ON public.admin_settings
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

INSERT INTO storage.buckets (id, name, public)
VALUES ('therapist-public-photos', 'therapist-public-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can read therapist public photos" ON storage.objects;
CREATE POLICY "Public can read therapist public photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'therapist-public-photos');
DROP POLICY IF EXISTS "Therapists upload own public photo" ON storage.objects;
CREATE POLICY "Therapists upload own public photo" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'therapist-public-photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
DROP POLICY IF EXISTS "Therapists update own public photo" ON storage.objects;
CREATE POLICY "Therapists update own public photo" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'therapist-public-photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
DROP POLICY IF EXISTS "Therapists delete own public photo" ON storage.objects;
CREATE POLICY "Therapists delete own public photo" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'therapist-public-photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP FUNCTION IF EXISTS public.get_discoverable_therapists();
CREATE FUNCTION public.get_discoverable_therapists()
RETURNS TABLE(
  id uuid,
  nickname text,
  public_bio text,
  public_region text,
  public_modality text,
  public_languages text[],
  therapist_avatar_url text,
  public_photo_url text,
  public_display_name text,
  accreditation_body text,
  accreditation_number text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    p.id,
    COALESCE(p.public_display_name, p.nickname) AS nickname,
    p.public_bio,
    p.public_region,
    p.public_modality,
    p.public_languages,
    p.therapist_avatar_url,
    p.public_photo_url,
    p.public_display_name,
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_body ELSE NULL END AS accreditation_body,
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_number ELSE NULL END AS accreditation_number
  FROM public.profiles p
  WHERE p.discoverable = true AND p.discoverable_status = 'approved'
  ORDER BY p.public_display_name NULLS LAST, p.nickname NULLS LAST
$$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated;
