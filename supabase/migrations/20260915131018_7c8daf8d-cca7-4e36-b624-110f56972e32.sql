-- 1) user_intelligence_profile: owner-read only, no client writes
REVOKE INSERT, UPDATE, DELETE ON public.user_intelligence_profile FROM authenticated;
REVOKE ALL ON public.user_intelligence_profile FROM anon;
GRANT SELECT ON public.user_intelligence_profile TO authenticated;
GRANT ALL ON public.user_intelligence_profile TO service_role;

-- 2) Lock therapist verification documents once approved
CREATE OR REPLACE FUNCTION public.therapist_credentials_approved(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.therapist_credentials tc
    WHERE tc.therapist_user_id = _user_id
      AND tc.status = 'approved'
  );
$$;

DROP POLICY IF EXISTS "Therapists can update own credential documents" ON storage.objects;
CREATE POLICY "Therapists can update own credential documents"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
)
WITH CHECK (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

DROP POLICY IF EXISTS "Therapists can delete own credential documents" ON storage.objects;
CREATE POLICY "Therapists can delete own credential documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

DROP POLICY IF EXISTS "Therapists can upload own credential documents" ON storage.objects;
CREATE POLICY "Therapists can upload own credential documents"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

DROP POLICY IF EXISTS "Therapists can update their own documents" ON storage.objects;
CREATE POLICY "Therapists can update their own documents"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'therapist-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
)
WITH CHECK (
  bucket_id = 'therapist-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

DROP POLICY IF EXISTS "Therapists can delete their own documents" ON storage.objects;
CREATE POLICY "Therapists can delete their own documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'therapist-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

DROP POLICY IF EXISTS "Therapists can upload their own documents" ON storage.objects;
CREATE POLICY "Therapists can upload their own documents"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'therapist-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT public.therapist_credentials_approved(auth.uid())
);

-- Admin management of verification documents
DROP POLICY IF EXISTS "Admins can view all therapist documents" ON storage.objects;
CREATE POLICY "Admins can view all therapist documents"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'therapist-documents' AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can manage credential documents" ON storage.objects;
CREATE POLICY "Admins can manage credential documents"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id IN ('therapist-credentials','therapist-documents') AND public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (bucket_id IN ('therapist-credentials','therapist-documents') AND public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can delete credential documents" ON storage.objects;
CREATE POLICY "Admins can delete credential documents"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id IN ('therapist-credentials','therapist-documents') AND public.has_role(auth.uid(), 'admin'::app_role));

-- 3) Narrow public therapist directory surface, revoke anon access to profiles
REVOKE ALL ON public.profiles FROM anon;

CREATE OR REPLACE VIEW public.therapist_public_directory
WITH (security_invoker = false) AS
SELECT
  p.id,
  COALESCE(p.public_display_name, p.nickname) AS public_display_name,
  COALESCE(p.public_bio, p.therapist_bio) AS public_bio,
  p.public_region,
  p.public_city,
  COALESCE(p.public_country, p.country) AS public_country,
  p.public_modality,
  p.public_languages,
  COALESCE(p.public_photo_url, p.therapist_avatar_url) AS public_photo_url,
  COALESCE(p.public_focus_areas, p.therapist_specialties) AS public_focus_areas,
  p.public_session_format,
  COALESCE(p.public_accepting_clients, p.therapist_available, true) AS public_accepting_clients,
  p.public_client_types,
  p.public_qualifications,
  p.public_what_to_expect,
  p.public_style_descriptors,
  p.public_good_fit_if,
  COALESCE(p.public_years_experience, p.years_experience) AS public_years_experience,
  p.response_time_hours,
  p.availability_windows,
  p.intro_video_url,
  p.session_formats,
  p.therapist_modalities,
  p.therapist_specialties,
  p.professional_title,
  p.session_length_minutes,
  p.timezone,
  p.therapist_how_i_work,
  p.therapist_fees_note,
  p.therapist_hourly_rate,
  p.therapist_currency,
  p.therapist_verified,
  p.accepted_client_countries,
  p.client_location_note,
  COALESCE(p.lgbtq_affirming, false) AS lgbtq_affirming
FROM public.profiles p
WHERE p.discoverable = true
  AND EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role
  );

GRANT SELECT ON public.therapist_public_directory TO anon, authenticated;