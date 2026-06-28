
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS opening_question text,
  ADD COLUMN IF NOT EXISTS opening_answer text,
  ADD COLUMN IF NOT EXISTS mood_words text[],
  ADD COLUMN IF NOT EXISTS mood_word_custom text,
  ADD COLUMN IF NOT EXISTS body_zones text[],
  ADD COLUMN IF NOT EXISTS one_sentence text,
  ADD COLUMN IF NOT EXISTS time_band text,
  ADD COLUMN IF NOT EXISTS reflection text,
  ADD COLUMN IF NOT EXISTS voice_used boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS additional_notes jsonb,
  ALTER COLUMN mood_int DROP NOT NULL,
  ALTER COLUMN stress_int DROP NOT NULL;
