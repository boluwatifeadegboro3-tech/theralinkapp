-- 1. Relax client INSERT policy on therapist_client_messages: remove global allow_client_messaging gate.
DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND tc.messaging_disabled = false
  )
);

-- 2. RPC: get connected therapist display info for the calling client.
-- Returns the therapist's chosen public display fields, restricted to therapists
-- the caller has an active or pending connection with.
CREATE OR REPLACE FUNCTION public.get_connected_therapist_display(p_therapist_user_id uuid)
RETURNS TABLE (
  display_name text,
  avatar_url text,
  bio text,
  modality text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COALESCE(NULLIF(p.public_display_name, ''), NULLIF(p.nickname, '')) AS display_name,
    COALESCE(NULLIF(p.public_photo_url, ''), NULLIF(p.therapist_avatar_url, '')) AS avatar_url,
    COALESCE(NULLIF(p.public_bio, ''), NULLIF(p.therapist_bio, '')) AS bio,
    NULLIF(p.public_modality, '') AS modality
  FROM public.profiles p
  WHERE p.id = p_therapist_user_id
    AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_user_id
        AND tc.client_user_id = auth.uid()
        AND tc.status IN ('active', 'pending')
    );
$$;

GRANT EXECUTE ON FUNCTION public.get_connected_therapist_display(uuid) TO authenticated;