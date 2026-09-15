DROP VIEW IF EXISTS public.therapist_public_directory;
REVOKE ALL ON FUNCTION public.therapist_credentials_approved(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_credentials_approved(uuid) TO authenticated, service_role;