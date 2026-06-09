
-- Add lapsed tracking + per-client billing lock
ALTER TABLE public.therapist_subscriptions
  ADD COLUMN IF NOT EXISTS lapsed_at timestamptz;

ALTER TABLE public.therapist_clients
  ADD COLUMN IF NOT EXISTS is_locked_by_billing boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_therapist_clients_lock
  ON public.therapist_clients (therapist_user_id, is_locked_by_billing);

-- Helper: is a given therapist_client locked?
CREATE OR REPLACE FUNCTION public.is_client_billing_locked(p_therapist_client_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT is_locked_by_billing FROM public.therapist_clients WHERE id = p_therapist_client_id), false);
$$;

-- Reconcile locks for a therapist based on their subscription status
CREATE OR REPLACE FUNCTION public.enforce_therapist_billing_lock(p_therapist_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status text;
  v_tier text;
  v_lapsed boolean;
  v_keep_ids uuid[];
BEGIN
  SELECT status, tier INTO v_status, v_tier
  FROM public.therapist_subscriptions
  WHERE therapist_id = p_therapist_id;

  -- Lapsed = paid tier (starter/pro) but subscription not active
  v_lapsed := (v_tier IN ('starter','pro') AND COALESCE(v_status,'inactive') <> 'active');

  IF NOT v_lapsed THEN
    -- Healthy: unlock everything
    UPDATE public.therapist_clients
       SET is_locked_by_billing = false
     WHERE therapist_user_id = p_therapist_id
       AND is_locked_by_billing = true;

    UPDATE public.therapist_subscriptions
       SET lapsed_at = NULL
     WHERE therapist_id = p_therapist_id AND lapsed_at IS NOT NULL;
    RETURN;
  END IF;

  -- Lapsed: keep 3 oldest active clients unlocked, lock the rest
  SELECT array_agg(id) INTO v_keep_ids FROM (
    SELECT id FROM public.therapist_clients
     WHERE therapist_user_id = p_therapist_id
       AND status = 'active'
     ORDER BY connected_at ASC NULLS LAST, created_at ASC
     LIMIT 3
  ) s;

  UPDATE public.therapist_clients
     SET is_locked_by_billing = (id <> ALL(COALESCE(v_keep_ids, ARRAY[]::uuid[])))
   WHERE therapist_user_id = p_therapist_id;

  UPDATE public.therapist_subscriptions
     SET lapsed_at = COALESCE(lapsed_at, now())
   WHERE therapist_id = p_therapist_id;
END;
$$;

-- Therapist manually selects up to 3 active clients while lapsed
CREATE OR REPLACE FUNCTION public.therapist_set_active_clients(p_client_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF array_length(p_client_ids, 1) > 3 THEN
    RAISE EXCEPTION 'You can only keep up to 3 active clients while billing is paused';
  END IF;

  -- Validate ownership
  IF EXISTS (
    SELECT 1 FROM unnest(p_client_ids) AS cid
    WHERE NOT EXISTS (
      SELECT 1 FROM public.therapist_clients
      WHERE id = cid AND therapist_user_id = v_uid
    )
  ) THEN
    RAISE EXCEPTION 'One or more clients do not belong to you';
  END IF;

  UPDATE public.therapist_clients
     SET is_locked_by_billing = (id <> ALL(COALESCE(p_client_ids, ARRAY[]::uuid[])))
   WHERE therapist_user_id = v_uid;
END;
$$;

GRANT EXECUTE ON FUNCTION public.is_client_billing_locked(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.enforce_therapist_billing_lock(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.therapist_set_active_clients(uuid[]) TO authenticated, service_role;
