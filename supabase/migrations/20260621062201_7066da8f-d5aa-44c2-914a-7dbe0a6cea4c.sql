CREATE TABLE public.daily_focus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  focus_date date NOT NULL,
  category text NOT NULL,
  title text NOT NULL,
  prompt text NOT NULL,
  cta_label text NOT NULL,
  cta_route text NOT NULL,
  source text NOT NULL DEFAULT 'ai',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, focus_date)
);

GRANT SELECT, INSERT ON public.daily_focus TO authenticated;
GRANT ALL ON public.daily_focus TO service_role;

ALTER TABLE public.daily_focus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own daily focus"
  ON public.daily_focus FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own daily focus"
  ON public.daily_focus FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_daily_focus_user_date ON public.daily_focus (user_id, focus_date DESC);