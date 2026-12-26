-- Moderators see safety flags only for people in the circles they run, and
-- never a therapist's private concern about a client.
--
-- Until now two policies let anyone with the moderator role read and close
-- every flag in Theralink, and moderator_resolve_risk_flag checked only the
-- role. A flag closed by a moderator also vanished from the console of the
-- person's own therapist.
--
-- Safe to run more than once.

DROP POLICY IF EXISTS "Moderators can view risk flags" ON public.risk_flags;
DROP POLICY IF EXISTS "Moderators can resolve risk flags" ON public.risk_flags;

-- Is this person an active member of a circle the caller runs? Watching a
-- circle as an observer does not count, because any moderator can do that.
CREATE OR REPLACE FUNCTION public.runs_circle_with(p_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circle_members cm
    JOIN public.circles c ON c.id = cm.circle_id
    WHERE cm.user_id = p_user_id AND cm.status = 'active'
      AND (c.moderator_user_id = auth.uid()
           OR EXISTS (SELECT 1 FROM public.circle_moderator_assignments a
                      WHERE a.circle_id = c.id AND a.therapist_user_id = auth.uid() AND a.status = 'active'))
  )
$$;
REVOKE ALL ON FUNCTION public.runs_circle_with(uuid) FROM PUBLIC, anon, authenticated;

-- The matched words stay out: a moderator learns that something was flagged
-- and where, never what the person wrote.
CREATE OR REPLACE FUNCTION public.get_moderator_risk_flags()
RETURNS TABLE (id uuid, user_id uuid, reason text, resolved boolean, created_at timestamptz, has_therapist boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT f.id, f.user_id, btrim(split_part(f.reason, ':', 1)), f.resolved, f.created_at,
           EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = f.user_id AND tc.status = 'active')
    FROM public.risk_flags f
    WHERE f.resolved = false
      AND f.reason NOT LIKE 'Therapist-reported concern:%'
      AND public.runs_circle_with(f.user_id)
    ORDER BY f.created_at DESC
    LIMIT 50;
END;
$$;
REVOKE ALL ON FUNCTION public.get_moderator_risk_flags() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_moderator_risk_flags() TO authenticated;

-- Closing follows the same rule. When the person has a therapist, only that
-- therapist closes it, so a moderator can never hide a flag from them.
CREATE OR REPLACE FUNCTION public.moderator_resolve_risk_flag(p_flag_id uuid, p_notes text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'moderator'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;

  UPDATE public.risk_flags f
     SET resolved = true, resolved_by = auth.uid(), resolved_at = now()
   WHERE f.id = p_flag_id
     AND f.resolved = false
     AND f.reason NOT LIKE 'Therapist-reported concern:%'
     AND public.runs_circle_with(f.user_id)
     AND NOT EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = f.user_id AND tc.status = 'active');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Risk flag not found';
  END IF;

  IF p_notes IS NOT NULL AND btrim(p_notes) <> '' THEN
    INSERT INTO public.moderation_logs (moderator_user_id, incident_type, notes)
    VALUES (auth.uid(), 'other', 'Risk flag resolved: ' || btrim(p_notes));
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) TO authenticated;

-- Should show 0: no rule is left that opens every flag to moderators.
SELECT count(*) AS should_be_0 FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'risk_flags' AND policyname ILIKE '%moderator%';
