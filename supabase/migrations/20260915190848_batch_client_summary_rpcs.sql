-- Batched versions of get_client_profile_for_therapist,
-- get_client_checkins_for_therapist and get_client_risk_flags_for_therapist,
-- for Therapist.tsx's dashboard load: it currently calls each of the three
-- once PER CLIENT (plus a therapist_assignments select), so a therapist
-- with N active clients makes ~4N round trips on every load and on every
-- realtime refresh. These batched equivalents take the whole caseload's
-- client IDs at once and return one result set covering all of them.
--
-- Each preserves the original function's exact authorization check (the
-- caller must be the therapist named in p_therapist_id, and each client_id
-- must have an active — or for the profile lookup, active/pending —
-- therapist_clients relationship with them) and its exact audit-logging
-- behavior: one audit_logs row per client actually accessed, matching the
-- per-client functions' mandatory access logging for compliance. A client
-- ID in p_client_ids that the therapist has no relationship with is simply
-- excluded from the result and from the audit log, the same as calling the
-- original single-client function for that ID would raise 'Unauthorized' —
-- here it's silently dropped rather than aborting the whole batch, since a
-- caller passing 50 IDs shouldn't have the other 49 fail because one was
-- stale (e.g. a relationship ended between page load and this call).
--
-- NOT YET VERIFIED AGAINST A LIVE DATABASE. These were written by tracing
-- the original functions' SQL and migration history; there is no staging
-- Supabase project connected to this environment to run them against.
-- Please verify in staging (or carefully in a transaction against prod,
-- rolled back) before relying on them: create a therapist test account
-- with a few active clients (including one with check-ins, one with an
-- unresolved risk flag, and one external client), call each function, and
-- confirm the returned rows match calling the original single-client
-- functions once per client, and that audit_logs gets one new row per
-- client per function call.

CREATE OR REPLACE FUNCTION public.get_client_profiles_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[]
)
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

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  SELECT
    'profiles', 'therapist_client_lookup', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_profile_view')
  FROM public.therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status IN ('active', 'pending');

  RETURN QUERY
  SELECT
    p.id, p.nickname, p.energy_level, p.intensity_level, p.timezone,
    p.support_goals, p.coping_patterns, p.country, p.life_experiences, p.custom_focus_areas
  FROM public.profiles p
  WHERE p.id IN (
    SELECT tc.client_user_id FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.client_user_id = ANY(p_client_ids)
      AND tc.status IN ('active', 'pending')
  );

  RETURN QUERY
  SELECT
    ec.id, ec.display_name AS nickname,
    NULL::text, NULL::text, NULL::text, NULL::text[], NULL::text[], NULL::text, NULL::jsonb, NULL::text[]
  FROM public.external_clients ec
  WHERE ec.id IN (
    SELECT tc.external_client_id FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.external_client_id = ANY(p_client_ids)
      AND tc.status IN ('active', 'pending')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_profiles_for_therapist_batch(uuid, uuid[]) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_profiles_for_therapist_batch(uuid, uuid[]) FROM PUBLIC, anon;


CREATE OR REPLACE FUNCTION public.get_client_checkins_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[],
  p_limit integer DEFAULT 30
)
RETURNS TABLE(
  client_id uuid,
  id uuid,
  mood_int integer,
  stress_int integer,
  sleep_quality_int integer,
  energy_level_int integer,
  feeling_tags text[],
  reflection_text text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit integer := LEAST(COALESCE(p_limit, 30), 100);
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  SELECT
    'check_ins', 'THERAPIST_VIEW', tc.client_user_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_view', 'client_id', tc.client_user_id, 'timestamp', now())
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status = 'active';

  RETURN QUERY
  SELECT ranked.user_id, ranked.id, ranked.mood_int, ranked.stress_int, ranked.sleep_quality_int,
         ranked.energy_level_int, ranked.feeling_tags, ranked.reflection_text, ranked.created_at
  FROM (
    SELECT
      ci.user_id, ci.id, ci.mood_int, ci.stress_int, ci.sleep_quality_int, ci.energy_level_int,
      ci.feeling_tags, ci.reflection_text, ci.created_at,
      ROW_NUMBER() OVER (PARTITION BY ci.user_id ORDER BY ci.created_at DESC) AS rn
    FROM check_ins ci
    WHERE ci.user_id IN (
      SELECT tc.client_user_id FROM therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_id
        AND tc.client_user_id = ANY(p_client_ids)
        AND tc.status = 'active'
    )
    AND ci.is_shared_with_therapist = true
  ) ranked
  WHERE ranked.rn <= v_limit
  ORDER BY ranked.user_id, ranked.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_checkins_for_therapist_batch(uuid, uuid[], integer) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_checkins_for_therapist_batch(uuid, uuid[], integer) FROM PUBLIC, anon;


CREATE OR REPLACE FUNCTION public.get_client_risk_flags_for_therapist_batch(
  p_therapist_id uuid,
  p_client_ids uuid[]
)
RETURNS TABLE(
  client_id uuid,
  id uuid,
  reason text,
  resolved boolean,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  SELECT
    'risk_flags', 'THERAPIST_VIEW', tc.client_user_id, p_therapist_id,
    jsonb_build_object(
      'access_type', 'therapist_client_view',
      'client_id', tc.client_user_id,
      'data_type', 'risk_flags',
      'timestamp', now()
    )
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = ANY(p_client_ids)
    AND tc.status = 'active';

  RETURN QUERY
  SELECT rf.user_id, rf.id, rf.reason, rf.resolved, rf.created_at
  FROM risk_flags rf
  WHERE rf.user_id IN (
    SELECT tc.client_user_id FROM therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.client_user_id = ANY(p_client_ids)
      AND tc.status = 'active'
  )
  ORDER BY rf.user_id, rf.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_client_risk_flags_for_therapist_batch(uuid, uuid[]) TO authenticated;
REVOKE ALL ON FUNCTION public.get_client_risk_flags_for_therapist_batch(uuid, uuid[]) FROM PUBLIC, anon;

COMMENT ON FUNCTION public.get_client_profiles_for_therapist_batch IS
'Batched equivalent of get_client_profile_for_therapist for a whole caseload
in one call. Same authorization + audit logging per client as the original.';

COMMENT ON FUNCTION public.get_client_checkins_for_therapist_batch IS
'Batched equivalent of get_client_checkins_for_therapist — returns up to
p_limit most recent shared check-ins per client (not per call), across the
whole given client_id array in one call. Same mandatory audit logging as
the original, one row per client actually accessed.';

COMMENT ON FUNCTION public.get_client_risk_flags_for_therapist_batch IS
'Batched equivalent of get_client_risk_flags_for_therapist for a whole
caseload in one call. Same mandatory audit logging as the original, one
row per client actually accessed.';
