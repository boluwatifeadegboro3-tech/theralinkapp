REVOKE EXECUTE ON FUNCTION public.get_client_profile_for_therapist(uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_client_profile_for_therapist(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_client_profile_for_therapist(uuid, uuid) TO service_role;

REVOKE EXECUTE ON FUNCTION public.share_history_on_connection() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.share_history_on_connection() TO service_role;