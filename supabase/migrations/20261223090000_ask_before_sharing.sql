-- Ask first: nothing is shared with a therapist until the person says so.
--
-- Since 20261222100000 every new entry was shared by default, including ones
-- saved before the person had a therapist. This is health information, so now:
--
-- 1. Entries are saved private until the person has made a choice
--    (client_privacy_settings.sharing_decided_at).
-- 2. Once connected, the app asks what to share: check-ins and check-up
--    results, writing and practices, saved moments, and (separately) whether
--    to include what is already saved. choose_sharing() records the answer.
-- 3. Check-up results and other activity follow the same choice.
--
-- People already connected to a therapist keep the sharing they have, so no
-- therapist suddenly loses what they have been shown. People with no therapist
-- and no choice of their own have the entries that were marked shared for
-- them since the default changed set back to private; nobody could read those.
-- Safety flags and alerts are not affected.
--
-- Safe to run more than once: the one-off changes in step 1 only happen the
-- first time.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'client_privacy_settings' AND column_name = 'sharing_decided_at'
  ) THEN
    ALTER TABLE public.client_privacy_settings
      ADD COLUMN sharing_decided_at timestamptz,
      -- Activity from this moment on is visible. NULL: chosen under the earlier rules, which still apply.
      ADD COLUMN sharing_from timestamptz;
    ALTER TABLE public.client_privacy_settings
      ALTER COLUMN share_check_ins SET DEFAULT false,
      ALTER COLUMN share_practices SET DEFAULT false,
      ALTER COLUMN share_moments SET DEFAULT false;

    -- Anyone with a row here set their own switches.
    UPDATE public.client_privacy_settings SET sharing_decided_at = updated_at;

    -- Already connected: keep what they have.
    INSERT INTO public.client_privacy_settings (user_id, share_check_ins, share_practices, share_moments, sharing_decided_at)
    SELECT DISTINCT tc.client_user_id, true, true, true, now()
    FROM public.therapist_clients tc
    JOIN auth.users u ON u.id = tc.client_user_id
    WHERE tc.status = 'active' AND tc.client_user_id IS NOT NULL
    ON CONFLICT (user_id) DO NOTHING;

    -- Never asked and no therapist: back to private.
    UPDATE public.check_ins e SET is_shared_with_therapist = false
    WHERE e.is_shared_with_therapist AND e.created_at >= public.sharing_default_since()
      AND NOT EXISTS (SELECT 1 FROM public.client_privacy_settings s WHERE s.user_id = e.user_id);
    UPDATE public.user_tool_entries e SET is_shared_with_therapist = false
    WHERE e.is_shared_with_therapist AND e.created_at >= public.sharing_default_since()
      AND NOT EXISTS (SELECT 1 FROM public.client_privacy_settings s WHERE s.user_id = e.user_id);
    UPDATE public.captured_moments e SET is_shared_with_therapist = false
    WHERE e.is_shared_with_therapist AND e.created_at >= public.sharing_default_since()
      AND NOT EXISTS (SELECT 1 FROM public.client_privacy_settings s WHERE s.user_id = e.user_id);
  END IF;
END;
$$;

-- New entries follow the person's choice; private when they have not made one.
CREATE OR REPLACE FUNCTION public.share_new_entry_by_default()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_on boolean;
BEGIN
  IF NEW.user_id IS NULL THEN RETURN NEW; END IF;
  SELECT CASE TG_TABLE_NAME
           WHEN 'check_ins' THEN s.share_check_ins
           WHEN 'user_tool_entries' THEN s.share_practices
           WHEN 'captured_moments' THEN s.share_moments
         END
    INTO v_on
  FROM public.client_privacy_settings s
  WHERE s.user_id = NEW.user_id AND s.sharing_decided_at IS NOT NULL;
  -- A Moment's words are also kept as a check-in row. On the Privacy screen
  -- Moments belong to "writing and practices", so that is the choice they follow.
  IF TG_TABLE_NAME = 'check_ins' AND to_jsonb(NEW)->>'entry_type' = 'moment' THEN
    SELECT s.share_practices INTO v_on
    FROM public.client_privacy_settings s
    WHERE s.user_id = NEW.user_id AND s.sharing_decided_at IS NOT NULL;
  END IF;
  NEW.is_shared_with_therapist := COALESCE(v_on, false);
  RETURN NEW;
END;
$$;

-- What the app needs to know before asking.
CREATE OR REPLACE FUNCTION public.get_my_sharing_choice()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN NULL ELSE jsonb_build_object(
    'decided', EXISTS (SELECT 1 FROM client_privacy_settings s WHERE s.user_id = auth.uid() AND s.sharing_decided_at IS NOT NULL),
    'connected', EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.client_user_id = auth.uid() AND tc.status = 'active'),
    'has_saved', EXISTS (SELECT 1 FROM check_ins e WHERE e.user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM user_tool_entries e WHERE e.user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM captured_moments e WHERE e.user_id = auth.uid())
      OR EXISTS (SELECT 1 FROM clinical_assessments e WHERE e.user_id = auth.uid())
  ) END;
$$;
REVOKE ALL ON FUNCTION public.get_my_sharing_choice() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_sharing_choice() TO authenticated;

-- The person's answer. Only for a first choice; later changes use the Privacy
-- screen (set_client_privacy), so single entries made private stay private.
CREATE OR REPLACE FUNCTION public.choose_sharing(p_check_ins boolean, p_practices boolean, p_moments boolean, p_include_saved boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_saved boolean := COALESCE(p_include_saved, false) AND (p_check_ins OR p_practices OR p_moments);
  v_first boolean;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;
  IF p_check_ins IS NULL OR p_practices IS NULL OR p_moments IS NULL THEN
    RAISE EXCEPTION 'invalid_choice' USING ERRCODE = '22023';
  END IF;

  INSERT INTO client_privacy_settings (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  UPDATE client_privacy_settings SET
    share_check_ins = p_check_ins,
    share_practices = p_practices,
    share_moments = p_moments,
    sharing_decided_at = now(),
    sharing_from = CASE WHEN v_saved THEN '-infinity'::timestamptz ELSE now() END,
    updated_at = now()
  WHERE user_id = v_uid AND sharing_decided_at IS NULL
  RETURNING true INTO v_first;
  IF v_first IS NOT TRUE THEN RAISE EXCEPTION 'already_chosen' USING ERRCODE = '22023'; END IF;

  IF v_saved THEN
    IF p_check_ins THEN
      UPDATE check_ins SET is_shared_with_therapist = true WHERE user_id = v_uid AND entry_type IS DISTINCT FROM 'moment' AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
    IF p_practices THEN
      UPDATE user_tool_entries SET is_shared_with_therapist = true WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
      UPDATE check_ins SET is_shared_with_therapist = true WHERE user_id = v_uid AND entry_type = 'moment' AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
    IF p_moments THEN
      UPDATE captured_moments SET is_shared_with_therapist = true WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
    END IF;
  END IF;
  RETURN jsonb_build_object('check_ins', p_check_ins, 'practices', p_practices, 'moments', p_moments, 'include_saved', v_saved);
END;
$$;
REVOKE ALL ON FUNCTION public.choose_sharing(boolean, boolean, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.choose_sharing(boolean, boolean, boolean, boolean) TO authenticated;

-- Changing a switch on the Privacy screen counts as a choice for that kind
-- only: the other kinds stay off until they are turned on too.
CREATE OR REPLACE FUNCTION public.set_client_privacy(p_kind text, p_share boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_hidden integer := 0;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated' USING ERRCODE = '42501'; END IF;
  IF p_kind NOT IN ('check_ins', 'practices', 'moments') OR p_share IS NULL THEN
    RAISE EXCEPTION 'invalid_setting' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.client_privacy_settings (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.client_privacy_settings SET
    share_check_ins = CASE WHEN p_kind = 'check_ins' THEN p_share ELSE share_check_ins END,
    share_practices = CASE WHEN p_kind = 'practices' THEN p_share ELSE share_practices END,
    share_moments = CASE WHEN p_kind = 'moments' THEN p_share ELSE share_moments END,
    sharing_from = CASE WHEN sharing_decided_at IS NULL THEN now() ELSE sharing_from END,
    sharing_decided_at = COALESCE(sharing_decided_at, now()),
    updated_at = now()
  WHERE user_id = v_uid;

  IF NOT p_share THEN
    IF p_kind = 'check_ins' THEN
      UPDATE public.check_ins SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND entry_type IS DISTINCT FROM 'moment' AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    ELSIF p_kind = 'practices' THEN
      UPDATE public.check_ins SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND entry_type = 'moment' AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
      UPDATE public.user_tool_entries SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    ELSE
      UPDATE public.captured_moments SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    END IF;
    GET DIAGNOSTICS v_hidden = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('kind', p_kind, 'share', p_share, 'hidden', v_hidden);
END;
$$;
REVOKE ALL ON FUNCTION public.set_client_privacy(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_client_privacy(text, boolean) TO authenticated;

-- Activity without its own shared flag: check-up results follow "check-ins",
-- steps, modules and pulse answers follow "practices".
CREATE OR REPLACE FUNCTION public.client_shares_activity(p_owner uuid, p_at timestamptz, p_kind text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM client_privacy_settings s
    WHERE s.user_id = p_owner AND s.sharing_decided_at IS NOT NULL
      AND CASE p_kind WHEN 'check_ins' THEN s.share_check_ins WHEN 'practices' THEN s.share_practices ELSE false END
      AND (s.sharing_from IS NULL OR p_at >= s.sharing_from)
  );
$$;
REVOKE ALL ON FUNCTION public.client_shares_activity(uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.client_shares_activity(uuid, timestamptz, text) TO service_role;

CREATE OR REPLACE FUNCTION public.therapist_may_see_kind(p_owner uuid, p_at timestamptz, p_kind text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_owner = auth.uid()
    OR NOT EXISTS (SELECT 1 FROM therapist_clients tc WHERE tc.therapist_user_id = auth.uid() AND tc.client_user_id = p_owner)
    OR (public.client_shares_activity(p_owner, p_at, p_kind)
        -- Chosen under the earlier rules: those still decide how far back it goes.
        AND (public.therapist_may_see(p_owner, p_at)
             OR EXISTS (SELECT 1 FROM client_privacy_settings s WHERE s.user_id = p_owner AND s.sharing_from IS NOT NULL)));
$$;
REVOKE ALL ON FUNCTION public.therapist_may_see_kind(uuid, timestamptz, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_may_see_kind(uuid, timestamptz, text) TO authenticated, service_role;

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.action_completions;
DROP POLICY IF EXISTS "Therapists see only what is shared" ON public.action_completions;
CREATE POLICY "Therapists see only what is shared" ON public.action_completions
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see_kind(user_id, completed_at, 'practices'));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.module_completions;
DROP POLICY IF EXISTS "Therapists see only what is shared" ON public.module_completions;
CREATE POLICY "Therapists see only what is shared" ON public.module_completions
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see_kind(user_id, completed_at, 'practices'));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.pulse_responses;
DROP POLICY IF EXISTS "Therapists see only what is shared" ON public.pulse_responses;
CREATE POLICY "Therapists see only what is shared" ON public.pulse_responses
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see_kind(user_id, created_at, 'practices'));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.clinical_assessments;
DROP POLICY IF EXISTS "Therapists see only what is shared" ON public.clinical_assessments;
CREATE POLICY "Therapists see only what is shared" ON public.clinical_assessments
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see_kind(user_id, created_at, 'check_ins'));

-- This read bypasses the policies above, so it applies the same rule itself.
CREATE OR REPLACE FUNCTION public.get_client_assessments_for_therapist(p_therapist_id uuid, p_client_id uuid)
RETURNS TABLE (id uuid, assessment_type text, total_score integer, severity text, created_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id AND client_user_id = p_client_id AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('clinical_assessments', 'THERAPIST_VIEW', p_client_id, p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_view', 'client_id', p_client_id, 'timestamp', now()));

  RETURN QUERY
  SELECT ca.id, ca.assessment_type, ca.total_score, ca.severity, ca.created_at
  FROM clinical_assessments ca
  WHERE ca.user_id = p_client_id
    AND public.therapist_may_see_kind(ca.user_id, ca.created_at, 'check_ins')
  ORDER BY ca.created_at DESC;
END;
$$;

-- Lets a therapist tell "has not been through the question yet" from an empty
-- week. It never says that someone chose to keep things private: that stays
-- between the person and the app. False for anyone who is not their therapist.
CREATE OR REPLACE FUNCTION public.client_sharing_choice_pending(p_client_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid() AND tc.client_user_id = p_client_id AND tc.status = 'active'
  ) AND NOT EXISTS (
    SELECT 1 FROM client_privacy_settings s WHERE s.user_id = p_client_id AND s.sharing_decided_at IS NOT NULL
  );
$$;
REVOKE ALL ON FUNCTION public.client_sharing_choice_pending(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_sharing_choice_pending(uuid) TO authenticated;
