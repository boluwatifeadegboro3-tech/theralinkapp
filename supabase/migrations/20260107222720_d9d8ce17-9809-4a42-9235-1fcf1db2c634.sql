-- Add CHECK constraint to enforce reflection_text length at database level
ALTER TABLE public.check_ins 
ADD CONSTRAINT check_reflection_text_length 
CHECK (reflection_text IS NULL OR char_length(reflection_text) <= 500);

-- Add CHECK constraints for mood_int and stress_int if not already present
-- These ensure values are within valid ranges (1-10)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_mood_int_range' AND conrelid = 'public.check_ins'::regclass
  ) THEN
    ALTER TABLE public.check_ins 
    ADD CONSTRAINT check_mood_int_range 
    CHECK (mood_int >= 1 AND mood_int <= 10);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_stress_int_range' AND conrelid = 'public.check_ins'::regclass
  ) THEN
    ALTER TABLE public.check_ins 
    ADD CONSTRAINT check_stress_int_range 
    CHECK (stress_int >= 1 AND stress_int <= 10);
  END IF;
END $$;