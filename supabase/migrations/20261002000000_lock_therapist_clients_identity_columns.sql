-- SECURITY FIX: a therapist could redirect their own therapist_clients row
-- to point at ANY other user by updating client_user_id, then read that
-- victim's check-ins, risk flags, clinical assessments, pulse responses,
-- and messages via therapist_can_view_client() — none of which checks
-- anything beyond "is there an active therapist_clients row for this pair".
--
-- The existing enforce_therapist_clients_client_update() trigger (see
-- 20260607095235_8e7dc096-7b56-4e3e-bbd8-8fdc723d9bb6.sql) already locks
-- client_user_id/therapist_user_id when the CLIENT is the one updating the
-- row, but only fires `IF auth.uid() = OLD.client_user_id AND auth.uid()
-- <> OLD.therapist_user_id` - it never covers the therapist-initiated path.
-- The "Therapists can update own client relationships" RLS policy's
-- WITH CHECK only re-verifies auth.uid() = therapist_user_id, which still
-- holds true after a therapist changes client_user_id to someone else's id
-- (their own id, the field they're NOT changing, is untouched).
--
-- This adds the symmetric guard for the therapist-initiated path. Legitimate
-- therapist-side updates only ever touch status, connected_at, settings,
-- and messaging_disabled (verified against every .update() call site in
-- the client against this table) - identity, demo, and external-id columns
-- are therefore locked for the therapist too, mirroring the client-side
-- trigger's own allow-list.
CREATE OR REPLACE FUNCTION public.enforce_therapist_clients_therapist_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only enforce when the row's therapist is the caller AND the caller is
  -- NOT the client (mirrors enforce_therapist_clients_client_update's guard
  -- in the other direction).
  IF auth.uid() = OLD.therapist_user_id AND auth.uid() <> OLD.client_user_id THEN
    IF NEW.therapist_user_id    IS DISTINCT FROM OLD.therapist_user_id
       OR NEW.client_user_id    IS DISTINCT FROM OLD.client_user_id
       OR NEW.is_demo           IS DISTINCT FROM OLD.is_demo
       OR NEW.external_client_id IS DISTINCT FROM OLD.external_client_id
       OR NEW.invited_at        IS DISTINCT FROM OLD.invited_at
       OR NEW.created_at        IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Therapists cannot change the identity of a client connection'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_therapist_clients_therapist_update ON public.therapist_clients;
CREATE TRIGGER trg_enforce_therapist_clients_therapist_update
  BEFORE UPDATE ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.enforce_therapist_clients_therapist_update();
