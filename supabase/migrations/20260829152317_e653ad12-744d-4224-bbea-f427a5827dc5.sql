REVOKE ALL ON FUNCTION public.get_ai_consent(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_ai_consent(uuid) TO authenticated, service_role;