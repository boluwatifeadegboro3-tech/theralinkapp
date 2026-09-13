ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS needs_help_now text[],
  ADD COLUMN IF NOT EXISTS dimensions_version smallint NOT NULL DEFAULT 1;