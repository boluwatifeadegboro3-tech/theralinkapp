-- 1) When a therapist-client connection becomes active, share the client's
-- existing check-ins with the connected therapist so they see the client's
-- existing picture immediately rather than an empty page.
CREATE OR REPLACE FUNCTION public.share_history_on_connection()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'active'
     AND NEW.client_user_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'active') THEN
    UPDATE public.check_ins
    SET is_shared_with_therapist = true
    WHERE user_id = NEW.client_user_id
      AND is_shared_with_therapist IS DISTINCT FROM true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_share_history_on_connection ON public.therapist_clients;
CREATE TRIGGER trg_share_history_on_connection
AFTER INSERT OR UPDATE OF status ON public.therapist_clients
FOR EACH ROW EXECUTE FUNCTION public.share_history_on_connection();

-- Backfill: clients already connected keep their history visible too.
UPDATE public.check_ins ci
SET is_shared_with_therapist = true
FROM public.therapist_clients tc
WHERE tc.client_user_id = ci.user_id
  AND tc.status = 'active'
  AND ci.is_shared_with_therapist IS DISTINCT FROM true;

-- 2) Include focus areas and life experiences in the profile a connected
-- therapist sees. Return type changes, so the function must be recreated.
DROP FUNCTION IF EXISTS public.get_client_profile_for_therapist(uuid, uuid);

CREATE FUNCTION public.get_client_profile_for_therapist(p_therapist_id uuid, p_client_id uuid)
RETURNS TABLE(
  id uuid,
  nickname text,
  energy_level text,
  intensity_level text,
  timezone text,
  support_goals text[],
  coping_patterns text[],
  country text,
  life_experiences jsonb,
  custom_focus_areas text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = p_client_id
    AND tc.status IN ('active', 'pending')
  ) THEN
    INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
      'profiles',
      'therapist_client_lookup',
      p_client_id,
      p_therapist_id,
      jsonb_build_object('access_type', 'therapist_client_profile_view')
    );

    RETURN QUERY
    SELECT
      p.id,
      p.nickname,
      p.energy_level,
      p.intensity_level,
      p.timezone,
      p.support_goals,
      p.coping_patterns,
      p.country,
      p.life_experiences,
      p.custom_focus_areas
    FROM public.profiles p
    WHERE p.id = p_client_id;
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
    AND tc.external_client_id = p_client_id
    AND tc.status IN ('active', 'pending')
  ) THEN
    RETURN QUERY
    SELECT
      ec.id,
      ec.display_name AS nickname,
      NULL::text AS energy_level,
      NULL::text AS intensity_level,
      NULL::text AS timezone,
      NULL::text[] AS support_goals,
      NULL::text[] AS coping_patterns,
      NULL::text AS country,
      NULL::jsonb AS life_experiences,
      NULL::text[] AS custom_focus_areas
    FROM public.external_clients ec
    WHERE ec.id = p_client_id;
    RETURN;
  END IF;

  RETURN;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_profile_for_therapist(uuid, uuid) TO authenticated;