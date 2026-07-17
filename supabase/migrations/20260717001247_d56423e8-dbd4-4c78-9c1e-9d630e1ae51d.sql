
-- ============================================================
-- Phase 3 — Wellbeing Intelligence Engine schema
-- ============================================================

-- Enum of wellbeing dimensions the analyzer scores.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wellbeing_dimension') THEN
    CREATE TYPE public.wellbeing_dimension AS ENUM (
      'anxiety','stress','mood','emotional_regulation',
      'confidence','self_esteem','motivation','energy','sleep',
      'social_connection','burnout','overthinking','relationships',
      'work_study_stress','recovery','coping_usage','reflection_consistency'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wellbeing_direction') THEN
    CREATE TYPE public.wellbeing_direction AS ENUM ('improving','stable','worsening');
  END IF;
END $$;

-- ---------------- wellbeing_dimensions ----------------
CREATE TABLE IF NOT EXISTS public.wellbeing_dimensions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dimension public.wellbeing_dimension NOT NULL,
  status_score NUMERIC(5,2),
  confidence NUMERIC(3,2) NOT NULL DEFAULT 0,
  direction public.wellbeing_direction,
  signal_count INT NOT NULL DEFAULT 0,
  evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, dimension)
);
CREATE INDEX IF NOT EXISTS idx_wellbeing_dimensions_user ON public.wellbeing_dimensions(user_id);

GRANT SELECT ON public.wellbeing_dimensions TO authenticated;
GRANT ALL ON public.wellbeing_dimensions TO service_role;
ALTER TABLE public.wellbeing_dimensions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own dimensions"
ON public.wellbeing_dimensions FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- ---------------- wellbeing_milestones ----------------
CREATE TABLE IF NOT EXISTS public.wellbeing_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dimension public.wellbeing_dimension,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_wellbeing_milestones_user_time
  ON public.wellbeing_milestones(user_id, occurred_at DESC);

GRANT SELECT ON public.wellbeing_milestones TO authenticated;
GRANT ALL ON public.wellbeing_milestones TO service_role;
ALTER TABLE public.wellbeing_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own milestones"
ON public.wellbeing_milestones FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- ---------------- intervention_outcomes ----------------
CREATE TABLE IF NOT EXISTS public.intervention_outcomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  intervention_key TEXT NOT NULL,
  target_dimension public.wellbeing_dimension,
  before_score NUMERIC(5,2),
  after_score NUMERIC(5,2),
  delta NUMERIC(5,2),
  source_notice_key TEXT,
  at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_user
  ON public.intervention_outcomes(user_id, at DESC);
CREATE INDEX IF NOT EXISTS idx_intervention_outcomes_key
  ON public.intervention_outcomes(intervention_key);

GRANT SELECT, INSERT ON public.intervention_outcomes TO authenticated;
GRANT ALL ON public.intervention_outcomes TO service_role;
ALTER TABLE public.intervention_outcomes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own intervention outcomes"
ON public.intervention_outcomes FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users insert own intervention outcomes"
ON public.intervention_outcomes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- ---------------- insight_actions ----------------
-- Static mapping table: dimension + direction -> suggested next-step actions.
-- Rows managed by staff/service_role; readable by all authenticated users.
CREATE TABLE IF NOT EXISTS public.insight_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension public.wellbeing_dimension NOT NULL,
  direction public.wellbeing_direction,
  action_key TEXT NOT NULL,
  label TEXT NOT NULL,
  cta_kind TEXT NOT NULL,
  cta_href TEXT,
  priority INT NOT NULL DEFAULT 100,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (dimension, direction, action_key)
);

GRANT SELECT ON public.insight_actions TO authenticated;
GRANT ALL ON public.insight_actions TO service_role;
ALTER TABLE public.insight_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated reads active insight actions"
ON public.insight_actions FOR SELECT TO authenticated
USING (active = true);

-- ---------------- updated_at triggers ----------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS trg_wellbeing_dimensions_updated_at ON public.wellbeing_dimensions;
CREATE TRIGGER trg_wellbeing_dimensions_updated_at
BEFORE UPDATE ON public.wellbeing_dimensions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_insight_actions_updated_at ON public.insight_actions;
CREATE TRIGGER trg_insight_actions_updated_at
BEFORE UPDATE ON public.insight_actions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
