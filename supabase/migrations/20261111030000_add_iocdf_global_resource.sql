-- Adds one global resource row for the International OCD Foundation.
--
-- Context: the "thoughts that scare me" onboarding item (intrusive
-- thoughts) sits at the edge of OCD-spectrum presentations, where
-- AI-generated reassurance-style content is a documented maintaining
-- behaviour rather than a relief (see
-- docs/audit/MENTAL_HEALTH_LANDSCAPE_AND_ROADMAP.md). The accompanying
-- code change in supabase/functions/generate-focus-plan/index.ts stops
-- sending this one carrying tag to the AI composer and instead gives it
-- one fixed, non-generated response that points to the Get Help page
-- for specialised resources -- this row is what that page then has to
-- show. It is a resource-directory entry only (no clinical claim), in
-- the same shape as every other row already in this table.
--
-- Like every other SQL file in this directory, this still needs to be
-- applied via Lovable's migration assistant before it takes effect on
-- the live database.
INSERT INTO public.resources (title, description, url, is_global, country)
SELECT
  'International OCD Foundation',
  'Specialises in OCD and intrusive thoughts -- information, treatment finder and support resources.',
  'https://iocdf.org',
  true,
  NULL
WHERE NOT EXISTS (
  SELECT 1 FROM public.resources WHERE title = 'International OCD Foundation'
);
