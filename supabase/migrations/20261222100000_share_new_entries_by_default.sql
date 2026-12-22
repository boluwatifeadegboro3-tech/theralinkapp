-- New entries are visible to a person's therapist by default.
--
-- From now on, every new check-in, piece of writing or practice
-- (user_tool_entries) and saved moment is shared with the person's
-- therapist when it is saved, whether or not they are connected yet. So a
-- therapist the person connects with later also sees what they did before
-- connecting.
--
-- The person stays in control through one privacy screen with a switch per
-- type (client_privacy_settings). Each switch is on unless they turn it off.
-- Turning a switch off hides every entry of that type saved since this
-- change and keeps new ones private. Turning it back on only applies to new
-- entries, so an entry hidden on its own is never shared again by surprise.
-- Single entries can still be made private one at a time.
--
-- Entries saved before this change keep exactly the sharing they had
-- (sharing_default_since marks the cut-over). Disconnecting still unshares
-- those older entries as before; newer entries keep their setting, and a
-- therapist only ever reads them while a connection is active (every
-- therapist read checks for an active connection).

-- 1. The moment the new default started, fixed the first time this runs.
-- Running the file again keeps the original date.
DO $$
BEGIN
  IF to_regprocedure('public.sharing_default_since()') IS NULL THEN
    EXECUTE format(
      'CREATE FUNCTION public.sharing_default_since() RETURNS timestamptz LANGUAGE sql IMMUTABLE AS $f$ SELECT %L::timestamptz $f$',
      now()
    );
  END IF;
END;
$$;
GRANT EXECUTE ON FUNCTION public.sharing_default_since() TO authenticated, service_role;

-- 2. The person's switches.
CREATE TABLE IF NOT EXISTS public.client_privacy_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  share_check_ins boolean NOT NULL DEFAULT true,
  share_practices boolean NOT NULL DEFAULT true,
  share_moments boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.client_privacy_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Own privacy settings are readable" ON public.client_privacy_settings;
CREATE POLICY "Own privacy settings are readable" ON public.client_privacy_settings
  FOR SELECT TO authenticated USING (user_id = auth.uid());
-- Changes go through set_client_privacy so hiding also applies to saved entries.
REVOKE INSERT, UPDATE, DELETE ON public.client_privacy_settings FROM anon, authenticated;

-- 3. New entries follow the switch for their type (on unless turned off).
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
  WHERE s.user_id = NEW.user_id;
  NEW.is_shared_with_therapist := COALESCE(v_on, true);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_share_new_check_in_while_connected ON public.check_ins;
DROP TRIGGER IF EXISTS trg_share_new_tool_entry_while_connected ON public.user_tool_entries;
DROP TRIGGER IF EXISTS trg_share_new_check_in_by_default ON public.check_ins;
DROP TRIGGER IF EXISTS trg_share_new_tool_entry_by_default ON public.user_tool_entries;
DROP TRIGGER IF EXISTS trg_share_new_moment_by_default ON public.captured_moments;
CREATE TRIGGER trg_share_new_check_in_by_default
  BEFORE INSERT ON public.check_ins
  FOR EACH ROW EXECUTE FUNCTION public.share_new_entry_by_default();
CREATE TRIGGER trg_share_new_tool_entry_by_default
  BEFORE INSERT ON public.user_tool_entries
  FOR EACH ROW EXECUTE FUNCTION public.share_new_entry_by_default();
CREATE TRIGGER trg_share_new_moment_by_default
  BEFORE INSERT ON public.captured_moments
  FOR EACH ROW EXECUTE FUNCTION public.share_new_entry_by_default();

-- 4. Changing a switch. Off hides that type's entries saved since the
-- cut-over; on only affects new entries.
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
    updated_at = now()
  WHERE user_id = v_uid;

  IF NOT p_share THEN
    IF p_kind = 'check_ins' THEN
      UPDATE public.check_ins SET is_shared_with_therapist = false
      WHERE user_id = v_uid AND created_at >= public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    ELSIF p_kind = 'practices' THEN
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

-- 5. Disconnecting unshares only entries from before the cut-over, as it
-- always did; newer entries keep the person's own setting for their next
-- therapist.
CREATE OR REPLACE FUNCTION public.unshare_history_on_disconnect()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.therapist_clients tc2
                 WHERE tc2.client_user_id = NEW.client_user_id AND tc2.status = 'active' AND tc2.id <> NEW.id) THEN
    UPDATE public.check_ins SET is_shared_with_therapist = false
    WHERE user_id = NEW.client_user_id AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
    UPDATE public.user_tool_entries SET is_shared_with_therapist = false
    WHERE user_id = NEW.client_user_id AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM false;
  END IF;
  RETURN NEW;
END;
$function$;

-- 6. "Share what I wrote before" (at connecting, or later from My therapist)
-- only reaches entries from before the cut-over. Anything newer that is
-- private was made private on purpose, so it is never shared by surprise.
CREATE OR REPLACE FUNCTION public.share_history_on_connection()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_share boolean;
BEGIN
  IF NEW.status = 'active' AND NEW.client_user_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'active') THEN
    SELECT COALESCE(share_history_on_connect, false) INTO v_share
    FROM public.user_preferences WHERE user_id = NEW.client_user_id;
    v_share := COALESCE(v_share, false);
    UPDATE public.therapist_clients SET shares_history = v_share WHERE id = NEW.id;
    IF v_share THEN
      UPDATE public.check_ins SET is_shared_with_therapist = true
      WHERE user_id = NEW.client_user_id AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM true;
      UPDATE public.user_tool_entries SET is_shared_with_therapist = true
      WHERE user_id = NEW.client_user_id AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM true;
      UPDATE public.user_preferences SET share_history_on_connect = false
      WHERE user_id = NEW.client_user_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.share_my_earlier_entries()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_check_ins integer;
  v_practices integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.therapist_clients WHERE client_user_id = v_uid AND status = 'active') THEN
    RAISE EXCEPTION 'no_active_therapist';
  END IF;
  UPDATE public.check_ins SET is_shared_with_therapist = true
  WHERE user_id = v_uid AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_check_ins = ROW_COUNT;
  UPDATE public.user_tool_entries SET is_shared_with_therapist = true
  WHERE user_id = v_uid AND created_at < public.sharing_default_since() AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_practices = ROW_COUNT;
  UPDATE public.therapist_clients SET shares_history = true
  WHERE client_user_id = v_uid AND status = 'active';
  RETURN jsonb_build_object('check_ins', v_check_ins, 'practices', v_practices);
END;
$$;

-- 7. Other activity (steps, modules, short questionnaires) from the cut-over
-- on is visible to the person's therapist whenever it happened, like entries.
-- Older activity keeps the earlier rule: from connecting onwards, or all of
-- it when the person chose to share their history.
CREATE OR REPLACE FUNCTION public.therapist_may_see(p_owner uuid, p_at timestamptz)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_owner = auth.uid()
    OR (p_at IS NOT NULL AND p_at >= public.sharing_default_since())
    OR NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = auth.uid()
        AND tc.client_user_id = p_owner
        AND NOT tc.shares_history
        AND (tc.connected_at IS NULL OR p_at IS NULL OR p_at < tc.connected_at)
    );
$$;

-- So the app can tell older entries (which keep their own setting) from new ones.
CREATE OR REPLACE FUNCTION public.get_sharing_default_since()
RETURNS timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.sharing_default_since();
$$;
REVOKE ALL ON FUNCTION public.get_sharing_default_since() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_sharing_default_since() TO authenticated;
