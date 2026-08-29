CREATE TABLE public.wellbeing_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  area_key TEXT NOT NULL,
  desired_outcome TEXT,
  statement TEXT NOT NULL,
  timeframe_days INTEGER NOT NULL DEFAULT 30,
  started_on DATE NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  ends_on DATE NOT NULL,
  baseline_value NUMERIC,
  baseline_captured_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active',
  review_note TEXT,
  review_outcome TEXT,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT wellbeing_goals_status_check CHECK (status IN ('active','completed','paused','ended')),
  CONSTRAINT wellbeing_goals_timeframe_check CHECK (timeframe_days BETWEEN 7 AND 365)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wellbeing_goals TO authenticated;
GRANT ALL ON public.wellbeing_goals TO service_role;

ALTER TABLE public.wellbeing_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own wellbeing goals"
  ON public.wellbeing_goals FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX wellbeing_goals_user_status_idx ON public.wellbeing_goals (user_id, status);

CREATE TRIGGER update_wellbeing_goals_updated_at
  BEFORE UPDATE ON public.wellbeing_goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();