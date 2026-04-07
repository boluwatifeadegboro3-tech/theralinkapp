-- Function to check seat availability for a valid invite code holder
CREATE OR REPLACE FUNCTION public.check_org_seat_availability(p_organization_id uuid)
RETURNS TABLE(license_id uuid, seat_count integer, used_seats integer, has_seats boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow authenticated users
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  RETURN QUERY
  SELECT 
    ol.id as license_id,
    ol.seat_count,
    ol.used_seats,
    (ol.used_seats < ol.seat_count) as has_seats
  FROM organization_licenses ol
  WHERE ol.organization_id = p_organization_id
  LIMIT 1;
END;
$$;