-- Sharing with a therapist starts from the day of connecting.
--
-- Until now, connecting to a therapist marked everything the person had ever
-- written as shared (share_history_on_connection), and a client-invited
-- therapist with a signed agreement could read all past entries, including
-- ones kept private (has_signed_client_history_consent). The app told people
-- their therapist would see "what you choose to share", so the two disagreed.
--
-- Now:
-- 1. Connecting shares nothing from before.
-- 2. While someone has an active therapist connection, each new check-in and
--    saved practice is shared with that therapist.
-- 3. Earlier entries are shared only when the person chooses to: one entry at
--    a time (the existing share toggle), or all at once with
--    share_my_earlier_entries().
-- 4. A signed agreement no longer opens past or private entries by itself.
--
-- Entries already shared before this migration stay as they are, so no
-- therapist suddenly loses what they have already been shown. Disconnecting
-- still unshares everything (unshare_history_on_disconnect, unchanged).

-- 1. No backfill on connection.
CREATE OR REPLACE FUNCTION public.share_history_on_connection()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN NEW;
END;
$$;

-- 2. New entries are shared while connected.
CREATE OR REPLACE FUNCTION public.share_new_entry_while_connected()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.client_user_id = NEW.user_id AND tc.status = 'active'
  ) THEN
    NEW.is_shared_with_therapist := true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_share_new_check_in_while_connected ON public.check_ins;
CREATE TRIGGER trg_share_new_check_in_while_connected
  BEFORE INSERT ON public.check_ins
  FOR EACH ROW EXECUTE FUNCTION public.share_new_entry_while_connected();

DROP TRIGGER IF EXISTS trg_share_new_tool_entry_while_connected ON public.user_tool_entries;
CREATE TRIGGER trg_share_new_tool_entry_while_connected
  BEFORE INSERT ON public.user_tool_entries
  FOR EACH ROW EXECUTE FUNCTION public.share_new_entry_while_connected();

-- 3. A deliberate choice to share everything written before connecting.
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
  WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_check_ins = ROW_COUNT;
  UPDATE public.user_tool_entries SET is_shared_with_therapist = true
  WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_practices = ROW_COUNT;
  RETURN jsonb_build_object('check_ins', v_check_ins, 'practices', v_practices);
END;
$$;

REVOKE ALL ON FUNCTION public.share_my_earlier_entries() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.share_my_earlier_entries() TO authenticated;

-- 4. Signing the agreement no longer opens past or private entries. The
-- function is kept (policies and therapist functions call it) and answers
-- false, so access follows each entry's own shared flag.
CREATE OR REPLACE FUNCTION public.has_signed_client_history_consent(p_therapist uuid, p_client uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT false;
$$;
REVOKE ALL ON FUNCTION public.has_signed_client_history_consent(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_signed_client_history_consent(uuid, uuid) TO authenticated, service_role;
