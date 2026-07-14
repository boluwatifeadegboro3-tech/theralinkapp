
ALTER TABLE public.user_intelligence_profile
  ADD COLUMN IF NOT EXISTS avg_mood_30d NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS avg_stress_30d NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS avg_sleep_30d NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS avg_energy_30d NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS mood_delta_7v14 NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS stress_delta_7v14 NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS sleep_delta_3v7 NUMERIC(4,2),
  ADD COLUMN IF NOT EXISTS checkin_streak_days INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_checkin_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS checkin_count_30d INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS dominant_tags_30d JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS focus_completion_rate_14d NUMERIC(4,3),
  ADD COLUMN IF NOT EXISTS unused_strategies JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS carrying_snapshot JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_focus_snapshot JSONB DEFAULT '[]'::jsonb;

ALTER PUBLICATION supabase_realtime ADD TABLE public.user_intelligence_profile;
