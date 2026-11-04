-- Phase 1 privacy remediation (THERALINK_NEXT_STEPS.md Part 1).
--
-- 1) user_tool_entries gets the per-entry therapist-sharing consent column
--    that check_ins/reflections/captured_moments already have and already
--    enforce everywhere they're read. Opt-in default (false), matching
--    check_ins' already-correct posture -- this is new exposure control
--    being retrofitted onto existing data, so the conservative default is
--    the right one regardless of what captured_moments defaults to.
ALTER TABLE public.user_tool_entries
  ADD COLUMN IF NOT EXISTS is_shared_with_therapist boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_user_tool_entries_shared
  ON public.user_tool_entries (user_id, is_shared_with_therapist)
  WHERE is_shared_with_therapist = true;

-- Also add the (user_id, created_at) index this table has always lacked
-- (unlike check_ins' equivalent) -- additive, same table already being
-- touched, and useful for History/Moments query patterns coming in Phase 2.
CREATE INDEX IF NOT EXISTS idx_user_tool_entries_user_created
  ON public.user_tool_entries (user_id, created_at DESC);

-- 1b) The per-entry flag above is set once, at write time (same pattern
--     check_ins/captured_moments already use -- a row's sharing state is a
--     snapshot of consent when it was written, not read dynamically later,
--     so changing the preference below never silently reshares or
--     re-hides anything already saved). This preference is what the new
--     write path (src/lib/toolEntry.ts) reads to decide that snapshot,
--     and what the new Settings toggle controls.
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS ai_toolkit_sharing_enabled boolean NOT NULL DEFAULT false;

-- 2) Defense-in-depth: user_tool_entries.user_id has no FK to auth.users,
--    unlike check_ins/captured_moments (both ON DELETE CASCADE). Account
--    deletion today relies solely on cleanup_user_data()'s explicit
--    DELETE. Add the FK so deletion is guaranteed at the DB level too --
--    skip gracefully if any orphaned rows exist rather than failing the
--    whole migration, matching this codebase's existing defensive pattern
--    for additive constraints.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.user_tool_entries ute
    LEFT JOIN auth.users u ON u.id = ute.user_id
    WHERE u.id IS NULL
  ) THEN
    ALTER TABLE public.user_tool_entries
      ADD CONSTRAINT user_tool_entries_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  ELSE
    RAISE NOTICE 'user_tool_entries has orphaned user_id rows; skipping FK addition until cleaned up';
  END IF;
END $$;

-- 3) get_client_tool_usage_for_therapist: add the same per-entry sharing
--    filter every sibling therapist-facing read already has. This
--    redefinition preserves the caller-identity guard that migration
--    20260711133535 injected into the live function (auth.uid() must
--    equal p_therapist_id) -- stated explicitly here now rather than
--    relying on that migration's one-time dynamic patch, and preserves
--    the existing active-relationship check and THERAPIST_VIEW audit log.
CREATE OR REPLACE FUNCTION public.get_client_tool_usage_for_therapist(
  p_therapist_id uuid,
  p_client_id uuid
)
RETURNS TABLE(
  tool_type text,
  usage_count bigint,
  last_used timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id
    AND client_user_id = p_client_id
    AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'user_tool_entries',
    'THERAPIST_VIEW',
    p_client_id,
    p_therapist_id,
    jsonb_build_object(
      'access_type', 'therapist_client_view',
      'client_id', p_client_id,
      'data_type', 'tool_usage_summary',
      'timestamp', now()
    )
  );

  RETURN QUERY
  SELECT
    ute.tool_type,
    COUNT(*)::bigint AS usage_count,
    MAX(ute.created_at) AS last_used
  FROM user_tool_entries ute
  WHERE ute.user_id = p_client_id
    AND ute.is_shared_with_therapist = true
  GROUP BY ute.tool_type
  ORDER BY usage_count DESC;
END;
$$;

-- 4) founder_activity_feed: replace the hardcoded single-email gate with
--    proper role-based access control (matching founder_signup_journeys,
--    which already does this correctly), and add the audit log entry
--    every other sensitive-access function in this codebase already
--    writes. No longer STABLE, since it now has a write side effect.
CREATE OR REPLACE FUNCTION public.founder_activity_feed(_limit integer DEFAULT 60)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _out jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'founder_activity_feed',
    'ADMIN_VIEW',
    auth.uid(),
    auth.uid(),
    jsonb_build_object('limit', least(greatest(_limit, 1), 200), 'timestamp', now())
  );

  SELECT coalesce(jsonb_agg(row_to_json(e) ORDER BY e.at DESC), '[]'::jsonb) INTO _out FROM (
    SELECT 'signup' AS kind, coalesce(p.nickname, p.full_name, 'Someone') AS who,
           CASE WHEN p.is_therapist THEN 'Therapist joined' ELSE 'New user registered' END AS label,
           p.created_at AS at
    FROM public.profiles p WHERE p.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'check_in', coalesce(p.nickname, p.full_name, 'Someone'), 'Completed a check-in', c.created_at
    FROM public.check_ins c JOIN public.profiles p ON p.id = c.user_id
    WHERE c.created_at > now() - interval '7 days' AND coalesce(c.is_demo,false) = false
    UNION ALL
    SELECT 'journal', coalesce(p.nickname, p.full_name, 'Someone'), 'Wrote a journal entry', r.created_at
    FROM public.reflections r JOIN public.profiles p ON p.id = r.user_id
    WHERE r.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'ai', coalesce(p.nickname, p.full_name, 'Someone'), 'Started an AI conversation', cc.created_at
    FROM public.chat_conversations cc JOIN public.profiles p ON p.id = cc.user_id
    WHERE cc.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'connection', coalesce(p.nickname, p.full_name, 'Someone'), 'Connected with a therapist', tc.connected_at
    FROM public.therapist_clients tc JOIN public.profiles p ON p.id = tc.client_user_id
    WHERE tc.connected_at > now() - interval '7 days' AND coalesce(tc.is_demo,false) = false
    UNION ALL
    SELECT 'tool', coalesce(p.nickname, p.full_name, 'Someone'), 'Completed ' || ute.tool_type, ute.created_at
    FROM public.user_tool_entries ute JOIN public.profiles p ON p.id = ute.user_id
    WHERE ute.created_at > now() - interval '7 days'
    ORDER BY at DESC
    LIMIT greatest(1, least(_limit, 200))
  ) e;

  RETURN _out;
END;
$function$;
