ALTER TABLE public.daily_focus
  ADD COLUMN IF NOT EXISTS completions jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS carry_context jsonb NOT NULL DEFAULT '{}'::jsonb;