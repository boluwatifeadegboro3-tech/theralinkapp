REVOKE EXECUTE ON FUNCTION public.cleanup_user_data(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_user_data(uuid) TO service_role;