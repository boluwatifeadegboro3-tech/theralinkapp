ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS text_size text NOT NULL DEFAULT 'medium';

ALTER TABLE public.user_preferences
  DROP CONSTRAINT IF EXISTS user_preferences_text_size_check;

ALTER TABLE public.user_preferences
  ADD CONSTRAINT user_preferences_text_size_check
  CHECK (text_size IN ('small', 'medium', 'large'));
