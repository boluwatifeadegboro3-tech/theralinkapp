CREATE TABLE public.progress_insight_cache (
  user_id uuid NOT NULL,
  day date NOT NULL DEFAULT CURRENT_DATE,
  source_hash text NOT NULL DEFAULT '',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.progress_insight_cache TO authenticated;
GRANT ALL ON public.progress_insight_cache TO service_role;
ALTER TABLE public.progress_insight_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress insights" ON public.progress_insight_cache
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);