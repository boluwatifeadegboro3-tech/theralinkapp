-- A plan that has ended no longer keeps its larger client allowance.
-- therapist_has_client_capacity used the saved client_limit whatever the
-- subscription status was, so a cancelled or unpaid Starter/Pro plan still let
-- new clients connect. Every connection path (invite links, emailed invites,
-- requests, imports, the therapist_clients trigger) asks this one function.
-- A larger allowance now needs a plan that is being paid for, or an unexpired
-- pilot grant; otherwise the free allowance of 3 applies.
-- Safe to run more than once.
CREATE OR REPLACE FUNCTION public.therapist_has_client_capacity(p_therapist_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_free CONSTANT integer := 3;
  v_limit integer := v_free;
  v_saved integer;
  v_status text;
  v_subscription text;
  v_pilot_tier text;
  v_active_count integer;
BEGIN
  SELECT client_limit, status, stripe_subscription_id
    INTO v_saved, v_status, v_subscription
    FROM public.therapist_subscriptions WHERE therapist_id = p_therapist_id;

  -- A paid allowance counts only while the Stripe subscription is being paid.
  IF v_saved IS NOT NULL AND v_saved > v_free
     AND COALESCE(v_status, 'inactive') IN ('active', 'trialing')
     AND v_subscription IS NOT NULL THEN
    v_limit := v_saved;
  END IF;

  -- A pilot grant counts until its end date.
  SELECT tier INTO v_pilot_tier FROM public.therapist_pilot_grants
   WHERE therapist_id = p_therapist_id AND ends_at > now()
   ORDER BY ends_at DESC LIMIT 1;
  IF v_pilot_tier IS NOT NULL THEN
    v_limit := GREATEST(v_limit, CASE v_pilot_tier
      WHEN 'starter' THEN 10
      WHEN 'pro' THEN 999999
      WHEN 'enterprise' THEN 999999
      ELSE v_free END);
  END IF;

  IF v_limit >= 999999 THEN RETURN true; END IF;
  -- Example clients never use a place.
  SELECT count(*) INTO v_active_count FROM public.therapist_clients
  WHERE therapist_user_id = p_therapist_id AND status = 'active' AND is_demo IS NOT TRUE;
  RETURN v_active_count < v_limit;
END;
$function$;
