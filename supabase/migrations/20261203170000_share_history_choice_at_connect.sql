-- An optional "Also share what I've written before today" choice when
-- connecting to a therapist. Off by default.
--
-- The client's choice is saved on their preferences before connecting (the
-- connection may only become active later, when the therapist accepts).
-- When the connection becomes active, this applies it once: earlier
-- check-ins and practices are shared, and the connection is marked so the
-- therapist also sees earlier completed steps, modules, pulse answers and
-- questionnaires. "Share my earlier entries" on My therapist does the same
-- later. AI insights stay private either way.

ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS share_history_on_connect boolean NOT NULL DEFAULT false;
ALTER TABLE public.therapist_clients
  ADD COLUMN IF NOT EXISTS shares_history boolean NOT NULL DEFAULT false;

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
      WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
      UPDATE public.user_tool_entries SET is_shared_with_therapist = true
      WHERE user_id = NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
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
  WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_check_ins = ROW_COUNT;
  UPDATE public.user_tool_entries SET is_shared_with_therapist = true
  WHERE user_id = v_uid AND is_shared_with_therapist IS DISTINCT FROM true;
  GET DIAGNOSTICS v_practices = ROW_COUNT;
  UPDATE public.therapist_clients SET shares_history = true
  WHERE client_user_id = v_uid AND status = 'active';
  RETURN jsonb_build_object('check_ins', v_check_ins, 'practices', v_practices);
END;
$$;

-- Earlier activity is visible when the client chose to share their history.
CREATE OR REPLACE FUNCTION public.therapist_may_see(p_owner uuid, p_at timestamptz)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_owner = auth.uid() OR NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
      AND tc.client_user_id = p_owner
      AND NOT tc.shares_history
      AND (tc.connected_at IS NULL OR p_at IS NULL OR p_at < tc.connected_at)
  );
$$;

-- A disconnect ends shared history too.
CREATE OR REPLACE FUNCTION public.reset_shares_history_on_disconnect()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM 'active' AND OLD.status = 'active' THEN
    NEW.shares_history := false;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_reset_shares_history_on_disconnect ON public.therapist_clients;
CREATE TRIGGER trg_reset_shares_history_on_disconnect
  BEFORE UPDATE OF status ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.reset_shares_history_on_disconnect();
