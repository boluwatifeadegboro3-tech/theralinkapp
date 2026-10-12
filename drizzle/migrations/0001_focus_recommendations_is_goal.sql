-- Lets the client tell which of today's steps belong to the user's active
-- wellbeing goal, so Today's Focus can visually separate "your focus" from
-- everything else instead of one undifferentiated list.
ALTER TABLE public.focus_recommendations
  ADD COLUMN IF NOT EXISTS is_goal boolean NOT NULL DEFAULT false;
