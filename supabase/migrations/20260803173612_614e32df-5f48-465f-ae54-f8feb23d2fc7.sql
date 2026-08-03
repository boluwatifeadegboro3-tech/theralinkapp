ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tone_preferences text[] NOT NULL DEFAULT '{}'::text[];