-- A fact's history (user_memory_fact_history) only ever covers the SAME
-- row being overwritten — it can't represent a worry resolving into a
-- differently-kinded, differently-worded win ("scared to tell Dad about
-- failing grade" -> "finally told Dad, he was understanding"), since a
-- kind change can never dedupe onto the same row (uniq_memory_facts_dedupe
-- is keyed on (user_id, kind, lower(subject))). This forward-only pointer
-- lets a newly-extracted fact say which earlier, different fact it
-- continues or resolves, so progress-insights can cite a genuine
-- cross-fact before/after instead of just an in-place one.
ALTER TABLE public.user_memory_facts
  ADD COLUMN related_fact_id UUID REFERENCES public.user_memory_facts(id) ON DELETE SET NULL;

CREATE INDEX idx_memory_facts_related ON public.user_memory_facts (related_fact_id)
  WHERE related_fact_id IS NOT NULL;
