ALTER TABLE public.user_intelligence_profile
ADD COLUMN IF NOT EXISTS recent_insights JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS dismissed_insight_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS predictive_flags JSONB NOT NULL DEFAULT '{}'::jsonb;

GRANT SELECT, INSERT, UPDATE ON public.user_intelligence_profile TO authenticated;
GRANT ALL ON public.user_intelligence_profile TO service_role;