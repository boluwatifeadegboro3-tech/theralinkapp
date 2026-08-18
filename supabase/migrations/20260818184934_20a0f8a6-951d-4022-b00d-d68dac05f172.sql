CREATE OR REPLACE FUNCTION public.get_requester_display_names(_client_ids uuid[])
RETURNS TABLE (id uuid, display_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id,
         coalesce(nullif(p.public_display_name, ''), nullif(p.nickname, ''), 'Client') AS display_name
  FROM public.profiles p
  WHERE p.id = ANY(coalesce(_client_ids, '{}'::uuid[]))
    AND (
      EXISTS (
        SELECT 1 FROM public.client_requests cr
        WHERE cr.client_user_id = p.id AND cr.therapist_user_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM public.therapist_clients tc
        WHERE tc.client_user_id = p.id AND tc.therapist_user_id = auth.uid()
      )
    );
$$;

GRANT EXECUTE ON FUNCTION public.get_requester_display_names(uuid[]) TO authenticated;