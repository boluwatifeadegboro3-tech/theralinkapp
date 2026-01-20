-- Fix: Remove unrestricted admin access to sensitive check-ins data
-- Replace with audited SECURITY DEFINER function

-- Step 1: Drop the permissive admin SELECT policy
DROP POLICY IF EXISTS "Admins can view all check-ins" ON public.check_ins;

-- Step 2: Create audited admin access function
CREATE OR REPLACE FUNCTION public.admin_view_user_checkins(_user_id uuid, _reason text)
RETURNS SETOF public.check_ins
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify caller is admin
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Admin role required';
  END IF;
  
  -- Require a reason for accessing sensitive data
  IF _reason IS NULL OR trim(_reason) = '' THEN
    RAISE EXCEPTION 'A reason must be provided for accessing user check-ins';
  END IF;
  
  -- Log the access to audit_logs
  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'check_ins', 
    'ADMIN_VIEW', 
    _user_id, 
    auth.uid(), 
    jsonb_build_object(
      'reason', _reason,
      'target_user_id', _user_id,
      'timestamp', now()
    )
  );
  
  -- Return the check-ins for the specified user
  RETURN QUERY SELECT * FROM check_ins WHERE user_id = _user_id;
END;
$$;