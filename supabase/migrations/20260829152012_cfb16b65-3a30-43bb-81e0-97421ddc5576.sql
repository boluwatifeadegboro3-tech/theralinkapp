ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS ai_features_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ai_personalization_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ai_memory_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ai_therapist_sharing_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ai_consent_updated_at timestamptz;

CREATE OR REPLACE FUNCTION public.get_ai_consent(_user_id uuid)
RETURNS TABLE (
  ai_features_enabled boolean,
  ai_personalization_enabled boolean,
  ai_memory_enabled boolean,
  ai_therapist_sharing_enabled boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COALESCE(p.ai_features_enabled, true),
    COALESCE(p.ai_personalization_enabled, true),
    COALESCE(p.ai_memory_enabled, true),
    COALESCE(p.ai_therapist_sharing_enabled, true)
  FROM public.user_preferences p
  WHERE p.user_id = _user_id
  UNION ALL
  SELECT true, true, true, true
  WHERE NOT EXISTS (SELECT 1 FROM public.user_preferences p2 WHERE p2.user_id = _user_id)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_ai_consent(uuid) TO authenticated, service_role;