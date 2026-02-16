-- Add mood goal target column to profiles
ALTER TABLE public.profiles
ADD COLUMN mood_goal_target integer;

-- Add comment for clarity
COMMENT ON COLUMN public.profiles.mood_goal_target IS 'User-set weekly average mood target (1-10). Nullable means no goal set.';