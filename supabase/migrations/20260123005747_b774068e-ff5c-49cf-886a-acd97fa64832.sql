-- Update the insight_type check constraint to include all valid insight types
ALTER TABLE public.ai_insights DROP CONSTRAINT IF EXISTS ai_insights_insight_type_check;

ALTER TABLE public.ai_insights ADD CONSTRAINT ai_insights_insight_type_check 
CHECK (insight_type = ANY (ARRAY['prediction'::text, 'intervention'::text, 'cohort'::text, 'warning'::text, 'celebration'::text]));