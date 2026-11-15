CREATE OR REPLACE FUNCTION public.get_ai_consent(_user_id uuid)
 RETURNS TABLE(ai_features_enabled boolean, ai_personalization_enabled boolean, ai_memory_enabled boolean, ai_therapist_sharing_enabled boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role'
     AND (auth.uid() IS NULL OR auth.uid() <> _user_id) THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(p.ai_features_enabled, true),
    COALESCE(p.ai_personalization_enabled, true),
    COALESCE(p.ai_memory_enabled, true),
    COALESCE(p.ai_therapist_sharing_enabled, true)
  FROM public.user_preferences p
  WHERE p.user_id = _user_id
  UNION ALL
  SELECT true, true, true, true
  WHERE NOT EXISTS (SELECT 1 FROM public.user_preferences p2 WHERE p2.user_id = _user_id)
  LIMIT 1;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_ai_consent(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_ai_consent(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.check_org_seat_availability(p_organization_id uuid)
 RETURNS TABLE(license_id uuid, seat_count integer, used_seats integer, has_seats boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN
    IF auth.uid() IS NULL THEN
      RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
    END IF;
    IF NOT (
      EXISTS (
        SELECT 1 FROM public.organization_members om
        WHERE om.organization_id = p_organization_id AND om.user_id = auth.uid()
      )
      OR public.has_role(auth.uid(), 'admin'::app_role)
    ) THEN
      RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN QUERY
  SELECT
    ol.id AS license_id,
    ol.seat_count,
    ol.used_seats,
    (ol.used_seats < ol.seat_count) AS has_seats
  FROM public.organization_licenses ol
  WHERE ol.organization_id = p_organization_id
  LIMIT 1;
END;
$function$;

REVOKE ALL ON FUNCTION public.check_org_seat_availability(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_org_seat_availability(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.promote_own_circle_membership(p_circle_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_max_size integer;
  v_active_count integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  -- Lock the circle row so concurrent promotions cannot both take the last spot.
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Circle not found' USING ERRCODE = 'P0002';
  END IF;

  -- Only someone who was offered a spot from the waitlist may take it.
  IF NOT EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites
    WHERE circle_id = p_circle_id
      AND user_id = v_user_id
      AND status IN ('pending', 'accepted')
  ) THEN
    RAISE EXCEPTION 'No waitlist invitation for this circle' USING ERRCODE = '42501';
  END IF;

  IF v_max_size IS NOT NULL THEN
    SELECT count(*) INTO v_active_count FROM public.circle_members
      WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;
    IF v_active_count >= v_max_size THEN
      RAISE EXCEPTION 'This circle is full' USING ERRCODE = '23514';
    END IF;
  END IF;

  PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
  UPDATE public.circle_members SET status = 'active'::circle_member_status
  WHERE circle_id = p_circle_id AND user_id = v_user_id AND status = 'waitlist'::circle_member_status;
  PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
END;
$function$;

REVOKE ALL ON FUNCTION public.promote_own_circle_membership(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_own_circle_membership(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_push_subscription_endpoint()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.endpoint IS NULL
     OR length(NEW.endpoint) > 2048
     OR NEW.endpoint !~* '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/' THEN
    RAISE EXCEPTION 'Unsupported push endpoint' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS validate_push_subscription_endpoint ON public.push_subscriptions;
CREATE TRIGGER validate_push_subscription_endpoint
  BEFORE INSERT OR UPDATE OF endpoint ON public.push_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.validate_push_subscription_endpoint();