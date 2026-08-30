GRANT EXECUTE ON FUNCTION public.therapist_can_view_client(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.moderator_can_view_profile(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_is_active_member_of_circle(uuid, uuid) TO authenticated;