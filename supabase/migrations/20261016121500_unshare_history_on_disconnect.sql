-- share_history_on_connection (20260912111402_...sql) sets
-- is_shared_with_therapist = true on all of a client's check-ins the
-- moment a therapist_clients row goes active, but nothing ever set it back
-- to false on disconnect. It's a single flag, not scoped to which
-- therapist it was shared with, so a client who disconnects from
-- Therapist A and later connects with Therapist B has every check-in
-- previously shared with A silently visible to B too — no new consent
-- step, nothing the client did to share it with B specifically.
--
-- Fix: reset the flag when a connection actually ends, so reconnecting
-- with a different therapist starts from an unshared state and the
-- existing share_history_on_connection trigger is what re-shares it (with
-- whoever the client is now actually connected to). Reconnecting with the
-- SAME therapist after a pause re-shares with them too, which is fine —
-- they'd already seen this history before.
--
-- This is a single-flag model, not a per-connection one — it doesn't
-- (and can't, retroactively) distinguish "shared because of this specific
-- connection" from "leaked from a previous one" for a client who is, right
-- now, already connected to a second therapist after an earlier ended
-- connection. The backfill below closes the gap for anyone currently
-- disconnected from everyone; a client already on their second therapist
-- at the time this runs keeps whatever they're currently sharing until
-- their next disconnect/reconnect cycle.

CREATE OR REPLACE FUNCTION public.unshare_history_on_disconnect()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.check_ins
  SET is_shared_with_therapist = false
  WHERE user_id = NEW.client_user_id
    AND is_shared_with_therapist IS DISTINCT FROM false
    -- Don't revoke if some other connection for this client is still
    -- active (the schema's data model expects at most one, but this keeps
    -- the trigger safe even if that ever changes).
    AND NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc2
      WHERE tc2.client_user_id = NEW.client_user_id
        AND tc2.status = 'active'
        AND tc2.id <> NEW.id
    );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_unshare_history_on_disconnect ON public.therapist_clients;
CREATE TRIGGER trg_unshare_history_on_disconnect
AFTER UPDATE OF status ON public.therapist_clients
FOR EACH ROW
WHEN (NEW.status = 'ended' AND OLD.status IS DISTINCT FROM 'ended')
EXECUTE FUNCTION public.unshare_history_on_disconnect();

-- Backfill: anyone with no currently active connection at all shouldn't
-- still have check-ins marked shared — covers everyone who disconnected
-- before this trigger existed, so a stale flag isn't waiting to leak into
-- their next therapist relationship.
UPDATE public.check_ins ci
SET is_shared_with_therapist = false
WHERE is_shared_with_therapist = true
  AND NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.client_user_id = ci.user_id AND tc.status = 'active'
  );
