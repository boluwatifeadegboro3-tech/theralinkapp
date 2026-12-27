-- The language of the page someone was on when they started signing up, so the
-- one-time reminder email is written in it. Empty means English.
ALTER TABLE public.pending_signups ADD COLUMN IF NOT EXISTS language text;
