
-- 1. Create secure RPC for joining organizations via invite code
CREATE OR REPLACE FUNCTION public.join_organization_via_invite(p_code text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_org_id uuid;
  v_uses_remaining integer;
  v_expires_at timestamptz;
  v_license_id uuid;
  v_seat_count integer;
  v_used_seats integer;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Check if user already belongs to an organization
  IF EXISTS (SELECT 1 FROM organization_members WHERE user_id = v_user_id) THEN
    RAISE EXCEPTION 'You already belong to an organization';
  END IF;

  -- Validate invite code
  SELECT oc.organization_id, oc.uses_remaining, oc.expires_at
  INTO v_org_id, v_uses_remaining, v_expires_at
  FROM org_invite_codes oc
  WHERE oc.code = upper(trim(p_code))
  AND (oc.uses_remaining IS NULL OR oc.uses_remaining > 0)
  AND (oc.expires_at IS NULL OR oc.expires_at > now());

  IF v_org_id IS NULL THEN
    RAISE EXCEPTION 'Invalid or expired invite code';
  END IF;

  -- Check seat availability
  SELECT ol.id, ol.seat_count, ol.used_seats
  INTO v_license_id, v_seat_count, v_used_seats
  FROM organization_licenses ol
  WHERE ol.organization_id = v_org_id
  LIMIT 1;

  IF v_license_id IS NULL THEN
    RAISE EXCEPTION 'Organization does not have a valid license';
  END IF;

  IF v_used_seats >= v_seat_count THEN
    RAISE EXCEPTION 'No available seats. Please contact the administrator.';
  END IF;

  -- Insert member
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (v_org_id, v_user_id, 'member');

  -- Update profile
  UPDATE profiles SET organization_id = v_org_id WHERE id = v_user_id;

  -- Decrement uses_remaining if applicable
  IF v_uses_remaining IS NOT NULL THEN
    UPDATE org_invite_codes
    SET uses_remaining = uses_remaining - 1
    WHERE code = upper(trim(p_code));
  END IF;

  -- Increment used_seats
  UPDATE organization_licenses
  SET used_seats = used_seats + 1
  WHERE id = v_license_id;

  RETURN json_build_object('success', true, 'organization_id', v_org_id);
END;
$$;

-- 2. Drop the open INSERT policy on organization_members
DROP POLICY IF EXISTS "Members can join organizations" ON public.organization_members;

-- 3. Restrict message_notifications INSERT to service_role only (triggers use SECURITY DEFINER)
DROP POLICY IF EXISTS "Users can create own notifications" ON public.message_notifications;

-- 4. Fix moderator_can_view_profile to filter active members only
CREATE OR REPLACE FUNCTION public.moderator_can_view_profile(_moderator_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circles c
    INNER JOIN public.circle_members cm ON cm.circle_id = c.id
    WHERE c.moderator_user_id = _moderator_id
    AND cm.user_id = _profile_id
    AND cm.status = 'active'
  )
$$;
