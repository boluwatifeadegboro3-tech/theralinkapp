ALTER TABLE public.notification_preferences
  ADD COLUMN IF NOT EXISTS email_client_requests boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS email_client_messages boolean NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.get_client_request_preview(_request_id uuid)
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
  support_preference text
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
    p.support_preference
  FROM public.client_requests cr
  LEFT JOIN public.profiles p ON p.id = cr.client_user_id
  WHERE cr.id = _request_id
    AND cr.therapist_user_id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.get_client_request_preview(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_client_request_preview(uuid) TO authenticated;