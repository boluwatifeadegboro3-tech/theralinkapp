-- The therapist view of shared check-ins is for reading only.
REVOKE ALL ON public.therapist_shared_check_ins FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.therapist_shared_check_ins TO authenticated;

-- Signed-out visitors have no reason to touch these tables.
REVOKE ALL ON public.client_privacy_settings FROM PUBLIC, anon;
REVOKE ALL ON public.therapist_shared_seen FROM PUBLIC, anon;

ALTER FUNCTION public.sharing_default_since() SET search_path = public;

ALTER POLICY "Own privacy settings are readable" ON public.client_privacy_settings
  USING (user_id = (select auth.uid()));
ALTER POLICY "Therapists read their own seen marks" ON public.therapist_shared_seen
  USING (therapist_id = (select auth.uid()));