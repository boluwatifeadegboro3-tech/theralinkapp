-- Lightweight in-house feature flags, following the same pattern already
-- used for analytics (analytics_events + useAnalytics) rather than wiring a
-- third-party provider with no API key available in this environment. A
-- real provider (LaunchDarkly, GrowthBook, Unleash) remains a worthwhile
-- upgrade later for advanced targeting/gradual-rollout UX — this covers the
-- actual gap: there was no way to gate a feature behind a toggle at all.
CREATE TABLE public.feature_flags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  enabled BOOLEAN NOT NULL DEFAULT false,
  rollout_percentage INTEGER NOT NULL DEFAULT 100 CHECK (rollout_percentage BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- Every client (including anonymous visitors) needs to read flags to decide
-- what to render — the flag definitions themselves aren't sensitive.
CREATE POLICY "Everyone can view feature flags"
ON public.feature_flags FOR SELECT
USING (true);

CREATE POLICY "Admins can manage feature flags"
ON public.feature_flags FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));
