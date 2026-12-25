-- A therapist's weekly times are written on their own clock. Clients need the
-- therapist's time zone to see and book the right moment, but cannot read the
-- therapist's profile row. This returns only the time zone, and only to
-- someone connected to that therapist. Safe to run more than once.
CREATE OR REPLACE FUNCTION public.get_connected_therapist_time_zone(p_therapist_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NULLIF(trim(p.timezone), '')
  FROM public.profiles p
  WHERE p.id = p_therapist_user_id
    AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_user_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    );
$$;

REVOKE ALL ON FUNCTION public.get_connected_therapist_time_zone(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_connected_therapist_time_zone(uuid) TO authenticated;
