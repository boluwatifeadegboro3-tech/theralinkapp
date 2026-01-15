-- Create a function to enforce single active circle membership per user
CREATE OR REPLACE FUNCTION public.enforce_single_active_circle()
RETURNS TRIGGER AS $$
BEGIN
  -- Only check when inserting or updating to 'active' status
  IF NEW.status = 'active' THEN
    -- Check if user already has an active circle membership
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

-- Create trigger to enforce single active membership
DROP TRIGGER IF EXISTS enforce_single_active_circle_trigger ON public.circle_members;
CREATE TRIGGER enforce_single_active_circle_trigger
  BEFORE INSERT OR UPDATE ON public.circle_members
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_single_active_circle();

-- Clean up existing duplicate active memberships (keep only the earliest one per user)
WITH ranked_memberships AS (
  SELECT id, user_id, circle_id, status, joined_at,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY joined_at ASC) as rn
  FROM public.circle_members
  WHERE status = 'active'
)
UPDATE public.circle_members
SET status = 'waitlist'
WHERE id IN (
  SELECT id FROM ranked_memberships WHERE rn > 1
);