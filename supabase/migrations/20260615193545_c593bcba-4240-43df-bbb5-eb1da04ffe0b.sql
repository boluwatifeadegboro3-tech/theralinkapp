ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS entry_type text NOT NULL DEFAULT 'check_in',
  ADD COLUMN IF NOT EXISTS title text;

ALTER TABLE public.check_ins
  DROP CONSTRAINT IF EXISTS check_ins_entry_type_check;
ALTER TABLE public.check_ins
  ADD CONSTRAINT check_ins_entry_type_check CHECK (entry_type IN ('check_in', 'journal'));

CREATE INDEX IF NOT EXISTS check_ins_user_entry_type_created_at_idx
  ON public.check_ins (user_id, entry_type, created_at DESC);