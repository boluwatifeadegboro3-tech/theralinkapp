ALTER TABLE public.user_preferences ADD COLUMN IF NOT EXISTS text_size text NOT NULL DEFAULT 'medium';
DO $$ BEGIN
  ALTER TABLE public.user_preferences ADD CONSTRAINT user_preferences_text_size_check CHECK (text_size IN ('small','medium','large'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
NOTIFY pgrst, 'reload schema';