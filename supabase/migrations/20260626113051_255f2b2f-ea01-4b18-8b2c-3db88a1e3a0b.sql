
-- 1. Tighten therapist_clients client UPDATE: drop fragile policy, use SECURITY DEFINER RPC for invite responses
DROP POLICY IF EXISTS "Clients can update own connection status" ON public.therapist_clients;

CREATE OR REPLACE FUNCTION public.respond_to_therapist_invite(_connection_id uuid, _accept boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _row public.therapist_clients%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO _row FROM public.therapist_clients WHERE id = _connection_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Connection not found';
  END IF;

  IF _row.client_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Not authorised';
  END IF;

  IF _row.status <> 'pending' THEN
    RAISE EXCEPTION 'Invitation is no longer pending';
  END IF;

  IF COALESCE(_row.is_locked_by_billing, false) THEN
    RAISE EXCEPTION 'Connection is locked';
  END IF;

  IF _accept THEN
    UPDATE public.therapist_clients
    SET status = 'active', connected_at = now()
    WHERE id = _connection_id;
  ELSE
    UPDATE public.therapist_clients
    SET status = 'ended'
    WHERE id = _connection_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.respond_to_therapist_invite(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.respond_to_therapist_invite(uuid, boolean) TO authenticated;

-- 2. Restrict early_access_signups: authenticated users may only insert their own email; anon may still insert (public landing form)
DROP POLICY IF EXISTS "Anyone can submit early access signup" ON public.early_access_signups;

CREATE POLICY "Anonymous visitors can submit early access signup"
ON public.early_access_signups
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Authenticated users can submit only their own email"
ON public.early_access_signups
FOR INSERT
TO authenticated
WITH CHECK (lower(email) = lower(auth.email()));
