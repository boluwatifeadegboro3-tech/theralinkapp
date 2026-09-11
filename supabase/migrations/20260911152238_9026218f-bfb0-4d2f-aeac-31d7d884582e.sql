-- A client's Focus Areas (profiles.life_experiences / custom_focus_areas) —
-- the feature the entire client-side check-in/focus/progress system is
-- organized around — are structurally invisible to their therapist: this
-- RPC's return shape never included them, so what a therapist sees instead
-- ("Client Goals" / support_goals) is a one-time signup snapshot that's
-- never updated again. This adds the three columns needed to show a
-- therapist their client's actual, current Focus Areas.
--
-- Reconstructed from the base definition in migration 20260414175403 plus
-- the caller-identity guard a later migration (20260711133535) injected
-- into this function's body via a dynamic DO block (it rewrites BEGIN to
-- BEGIN + guard for any therapist-facing RPC missing it — this function's
-- base definition had no guard, so it was patched). The guard, the
-- therapist_clients active/pending relationship check on both branches, and
-- the audit_logs insert on the internal-client branch are preserved
-- unchanged. Adding output columns changes the return type, so this
-- requires DROP + CREATE rather than CREATE OR REPLACE. No explicit GRANT
-- exists for this function anywhere in prior migrations, so the default
-- PUBLIC execute grant applies before and after — nothing to re-grant (the
-- internal auth.uid() guard is what actually restricts access, not the
-- grant).

DROP FUNCTION IF EXISTS public.get_client_profile_for_therapist(uuid, uuid);

CREATE FUNCTION public.get_client_profile_for_therapist(p_therapist_id uuid, p_client_id uuid)
 RETURNS TABLE(id uuid, nickname text, energy_level text, intensity_level text, timezone text, support_goals text[], coping_patterns text[], country text, life_experiences jsonb, custom_focus_areas text[], focus_areas_updated_at timestamptz)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  -- First try internal client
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
      p.custom_focus_areas,
      p.focus_areas_updated_at
    FROM public.profiles p
    WHERE p.id = p_client_id;
    RETURN;
  END IF;

  -- Try external client (p_client_id is the external_clients.id in this case)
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
      NULL::text[] AS custom_focus_areas,
      NULL::timestamptz AS focus_areas_updated_at
    FROM public.external_clients ec
    WHERE ec.id = p_client_id;
    RETURN;
  END IF;

  -- No valid relationship found
  RETURN;
END;
$function$;
