-- Flag definitions (names, descriptions, disabled/in-progress flags) are no
-- longer readable by everyone. Admins keep full access via their existing
-- policy; everyone else evaluates flags through a narrow function that only
-- returns the minimum fields for flags that are switched on.
DROP POLICY IF EXISTS "Everyone can view feature flags" ON public.feature_flags;

REVOKE ALL ON public.feature_flags FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;

CREATE OR REPLACE FUNCTION public.get_active_feature_flags()
RETURNS TABLE (key text, enabled boolean, rollout_percentage integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT f.key, f.enabled, f.rollout_percentage
  FROM public.feature_flags f
  WHERE f.enabled = true
$$;

REVOKE ALL ON FUNCTION public.get_active_feature_flags() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_feature_flags() TO anon, authenticated, service_role;