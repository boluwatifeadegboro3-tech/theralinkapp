-- related_fact_id (previous migration) is a one-hop pointer: a fact can say
-- which single earlier fact it continues. A situation with three or more
-- stages (a worry, then an attempt that didn't land, then the eventual win)
-- needs a whole chain walked to be shown, which a single FK lookup can't do
-- cheaply. situation_id is a durable grouping tag shared by every fact in
-- a chain — set to the thread's root fact's own id — so progress-insights
-- can fetch a whole situation with one query instead of walking pointers.
--
-- Deliberately not a foreign key: it's a group label, not a pointer to a
-- specific row, and a thread's identity should survive even if one of its
-- facts is later forgotten. The root fact of a thread never sets this on
-- itself (it would just duplicate its own id); only descendants carry it.
ALTER TABLE public.user_memory_facts
  ADD COLUMN situation_id UUID;

CREATE INDEX idx_memory_facts_situation ON public.user_memory_facts (situation_id)
  WHERE situation_id IS NOT NULL;
