-- Add linkage metadata to reflections so saved reflections carry their full context
-- (insight source, mood/emotions at the time, related check-in, therapist share flag).
ALTER TABLE public.reflections
  ADD COLUMN IF NOT EXISTS notice_key text,
  ADD COLUMN IF NOT EXISTS insight_body text,
  ADD COLUMN IF NOT EXISTS notice_kind text,
  ADD COLUMN IF NOT EXISTS mood_at_time integer,
  ADD COLUMN IF NOT EXISTS emotions text[],
  ADD COLUMN IF NOT EXISTS check_in_id uuid,
  ADD COLUMN IF NOT EXISTS recovery_delta numeric;

CREATE INDEX IF NOT EXISTS reflections_user_created_idx
  ON public.reflections (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS reflections_notice_key_idx
  ON public.reflections (user_id, notice_key);