REVOKE EXECUTE ON FUNCTION public.set_own_discoverability(boolean) FROM anon;
REVOKE EXECUTE ON FUNCTION public.set_own_discoverability(boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_own_discoverability(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_own_discoverability(boolean) TO service_role;