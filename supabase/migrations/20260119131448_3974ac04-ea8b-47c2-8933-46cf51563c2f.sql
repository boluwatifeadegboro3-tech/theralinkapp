-- Create function to get circle member counts (bypasses RLS for aggregate data only)
CREATE OR REPLACE FUNCTION public.get_circle_member_counts()
RETURNS TABLE(circle_id uuid, active_count bigint, waitlist_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    cm.circle_id,
    COUNT(*) FILTER (WHERE cm.status = 'active') as active_count,
    COUNT(*) FILTER (WHERE cm.status = 'waitlist') as waitlist_count
  FROM circle_members cm
  GROUP BY cm.circle_id
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_circle_member_counts() TO authenticated;