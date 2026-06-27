
-- Add directive day-plan columns to daily_focus, switch cache key to per-day (no time band split).
ALTER TABLE public.daily_focus
  ADD COLUMN IF NOT EXISTS theme TEXT,
  ADD COLUMN IF NOT EXISTS opening_line TEXT,
  ADD COLUMN IF NOT EXISTS steps JSONB;

DROP INDEX IF EXISTS public.daily_focus_user_date_band_uq;

-- Collapse any duplicate (user_id, focus_date) rows (keep newest) before adding the unique key.
WITH ranked AS (
  SELECT id,
         row_number() OVER (PARTITION BY user_id, focus_date ORDER BY created_at DESC NULLS LAST, id DESC) AS rn
  FROM public.daily_focus
)
DELETE FROM public.daily_focus
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

CREATE UNIQUE INDEX IF NOT EXISTS daily_focus_user_date_uq
  ON public.daily_focus (user_id, focus_date);
