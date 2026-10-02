-- The client-request preview UI (ClientRequestPreviewDialog.tsx) already has
-- fields for age and country, but the RPC backing it never selected them, so
-- a therapist reviewing a connection request never saw either.
DROP FUNCTION IF EXISTS public.get_client_request_preview(uuid);
CREATE FUNCTION public.get_client_request_preview(_request_id uuid)
RETURNS TABLE (
  request_id uuid,
  status text,
  created_at timestamptz,
  expires_at timestamptz,
  message text,
  display_name text,
  pronouns text,
  support_goals text[],
  custom_goals text[],
  onboarding_goals text[],
  session_format text,
  typical_availability text,
  support_preference text,
  age_range text,
  country text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    cr.id,
    cr.status,
    cr.created_at,
    cr.expires_at,
    cr.message,
    COALESCE(p.public_display_name, p.nickname, 'Client'),
    p.pronouns,
    p.support_goals,
    p.custom_onboarding_goals,
    p.onboarding_goals,
    p.session_format,
    p.typical_availability,
    p.support_preference,
    p.age_range,
    p.country
  FROM public.client_requests cr
  LEFT JOIN public.profiles p ON p.id = cr.client_user_id
  WHERE cr.id = _request_id
    AND cr.therapist_user_id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.get_client_request_preview(uuid) TO authenticated;
