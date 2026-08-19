CREATE OR REPLACE FUNCTION public.get_therapist_display_for_client(_ids uuid[])
RETURNS TABLE(id uuid, display_name text, professional_title text, avatar_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id,
         COALESCE(NULLIF(p.public_display_name, ''), NULLIF(p.nickname, ''), 'Therapist')::text,
         p.professional_title::text,
         p.therapist_avatar_url::text
  FROM public.profiles p
  WHERE p.id = ANY(_ids)
    AND (
      EXISTS (SELECT 1 FROM public.client_requests r
              WHERE r.therapist_user_id = p.id AND r.client_user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.client_invitations i
                 WHERE i.therapist_user_id = p.id AND i.invited_user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.therapist_clients tc
                 WHERE tc.therapist_user_id = p.id AND tc.client_user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM public.connection_history ch
                 WHERE ch.therapist_user_id = p.id AND ch.client_user_id = auth.uid())
    );
$$;

REVOKE ALL ON FUNCTION public.get_therapist_display_for_client(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_therapist_display_for_client(uuid[]) TO authenticated;