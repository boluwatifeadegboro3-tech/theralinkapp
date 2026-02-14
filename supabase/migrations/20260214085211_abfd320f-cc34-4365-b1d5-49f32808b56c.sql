
-- Add last_streak_reminder to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_streak_reminder timestamptz;

-- Add last_session_reminder to circle_members
ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS last_session_reminder timestamptz;
