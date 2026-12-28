-- Therapist photos stop being readable by anyone holding an old link.
-- The bucket becomes private (done with the storage settings, not here) and a
-- photo can be read only while it is being shared: by its owner, an admin,
-- anyone while the therapist is listed, and the people that therapist is
-- connected to or has invited. The app asks for a short-lived link each time.

CREATE OR REPLACE FUNCTION public.can_view_therapist_photo(_owner text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH o AS (
    SELECT CASE
      WHEN _owner ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN _owner::uuid
    END AS id
  )
  SELECT o.id IS NOT NULL AND (
    auth.uid() = o.id
    OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::app_role))
    -- Listed in Find a therapist: the same rule as get_discoverable_therapists.
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = o.id AND p.discoverable = true AND p.discoverable_status = 'approved'
        AND EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role))
    OR (auth.uid() IS NOT NULL AND (
      EXISTS (SELECT 1 FROM public.therapist_clients tc
              WHERE tc.therapist_user_id = o.id AND tc.client_user_id = auth.uid()
                AND tc.status IN ('active', 'pending'))
      OR EXISTS (SELECT 1 FROM public.client_requests r
                 WHERE r.therapist_user_id = o.id AND r.client_user_id = auth.uid() AND r.status = 'pending')
      OR EXISTS (SELECT 1 FROM public.client_invitations i
                 WHERE i.therapist_user_id = o.id AND i.status = 'pending' AND i.expires_at > now()
                   AND (i.invited_user_id = auth.uid()
                        OR lower(i.invited_email) = lower(NULLIF(auth.jwt() ->> 'email', ''))))
    ))
  )
  FROM o;
$$;

REVOKE ALL ON FUNCTION public.can_view_therapist_photo(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_view_therapist_photo(text) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Public can read therapist public photos" ON storage.objects;
DROP POLICY IF EXISTS "Therapist photos readable while shared" ON storage.objects;
CREATE POLICY "Therapist photos readable while shared"
  ON storage.objects FOR SELECT TO public
  USING (
    bucket_id = 'therapist-public-photos'
    AND public.can_view_therapist_photo((storage.foldername(name))[1])
  );
