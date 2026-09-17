ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS carrying_tag TEXT,
  ADD COLUMN IF NOT EXISTS carrying_tag_source TEXT;

ALTER TABLE public.check_ins
  ADD CONSTRAINT check_ins_carrying_tag_source_chk
  CHECK (carrying_tag_source IS NULL OR carrying_tag_source IN ('inferred','user'));

CREATE INDEX IF NOT EXISTS check_ins_user_carrying_tag_idx
  ON public.check_ins (user_id, carrying_tag);