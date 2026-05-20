
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS week4_reflection_answered_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.week4_reflections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  answer TEXT NOT NULL CHECK (answer IN ('helping','figuring_out','instead_of_reaching_out')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.week4_reflections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own week4 reflections"
  ON public.week4_reflections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own week4 reflections"
  ON public.week4_reflections FOR INSERT
  WITH CHECK (auth.uid() = user_id);
