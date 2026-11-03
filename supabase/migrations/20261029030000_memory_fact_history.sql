-- user_memory_facts.detail is overwritten on every re-mention (see
-- extract-memory-facts' merge-on-subject upsert), so the moment a situation
-- changes — "scared to tell Dad" becomes "told Dad" — the earlier state is
-- gone. There is no way to honestly show a before/after, which is exactly
-- what What's Changing needs. This table is an append-only log of what a
-- fact's detail/meta/certainty were immediately before each overwrite, so
-- that trail survives.
CREATE TABLE public.user_memory_fact_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fact_id UUID NOT NULL REFERENCES public.user_memory_facts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  detail TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  certainty TEXT,
  source_type TEXT,
  source_id UUID,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_memory_fact_history_fact ON public.user_memory_fact_history (fact_id, recorded_at DESC);
CREATE INDEX idx_memory_fact_history_user ON public.user_memory_fact_history (user_id, recorded_at DESC);

GRANT SELECT ON public.user_memory_fact_history TO authenticated;
GRANT ALL ON public.user_memory_fact_history TO service_role;
ALTER TABLE public.user_memory_fact_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own memory fact history" ON public.user_memory_fact_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
-- inserts come from service role (extract-memory-facts) only, mirroring
-- user_memory_facts' own insert policy above it.
