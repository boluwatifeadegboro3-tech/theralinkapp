-- SECURITY FIX (RLS/permissions re-audit, #202): see repo migration 20261105090000.
CREATE OR REPLACE FUNCTION public.therapist_can_view_client(therapist_uuid uuid, client_uuid uuid)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> therapist_uuid THEN
    RETURN FALSE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.therapist_clients
    WHERE therapist_user_id = therapist_uuid
    AND client_user_id = client_uuid
    AND status = 'active'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.moderator_can_view_profile(_moderator_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circles c
    INNER JOIN public.circle_members cm ON cm.circle_id = c.id
    WHERE c.moderator_user_id = _moderator_id
    AND cm.user_id = _profile_id
    AND cm.status = 'active'
    AND _moderator_id = auth.uid()
  )
$$;
