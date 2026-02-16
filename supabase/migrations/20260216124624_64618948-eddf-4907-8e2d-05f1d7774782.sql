
-- Sprint progress table
CREATE TABLE public.stability_sprint_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  day_number integer NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  completed_at timestamptz DEFAULT now(),
  reflection_notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, day_number)
);

ALTER TABLE public.stability_sprint_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own sprint progress"
  ON public.stability_sprint_progress
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Profile columns for sprint state
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS stability_sprint_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS stability_sprint_completed boolean DEFAULT false;
