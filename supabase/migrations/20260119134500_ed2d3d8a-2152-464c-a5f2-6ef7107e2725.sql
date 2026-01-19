-- Update enforce_single_active_circle to skip enforcement for admins/moderators
CREATE OR REPLACE FUNCTION public.enforce_single_active_circle()
RETURNS TRIGGER AS $$
BEGIN
  -- Only check when inserting or updating to 'active' status
  IF NEW.status = 'active' THEN
    -- Skip enforcement for admins and moderators
    IF EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = NEW.user_id 
      AND role IN ('admin', 'moderator')
    ) THEN
      RETURN NEW;
    END IF;
    
    -- Check if regular user already has an active circle membership
    IF EXISTS (
      SELECT 1 FROM public.circle_members 
      WHERE user_id = NEW.user_id 
      AND status = 'active' 
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) THEN
      RAISE EXCEPTION 'User can only have one active circle membership at a time';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update get_circle_member_counts to exclude admin/moderator from counts
CREATE OR REPLACE FUNCTION public.get_circle_member_counts()
RETURNS TABLE(circle_id uuid, active_count bigint, waitlist_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    cm.circle_id,
    COUNT(*) FILTER (
      WHERE cm.status = 'active' 
      AND NOT EXISTS (
        SELECT 1 FROM user_roles ur 
        WHERE ur.user_id = cm.user_id 
        AND ur.role IN ('admin', 'moderator')
      )
    ) as active_count,
    COUNT(*) FILTER (WHERE cm.status = 'waitlist') as waitlist_count
  FROM circle_members cm
  GROUP BY cm.circle_id
$$;