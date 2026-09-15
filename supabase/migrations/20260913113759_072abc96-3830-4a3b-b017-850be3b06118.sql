-- This migration is byte-identical to 20260911142949_4e71b4c3-0c03-4f4d-a275-1b0d7c3f6824.sql
-- (same table, indexes, RLS policies and trigger, created twice by mistake).
-- Rewritten to be fully idempotent rather than deleted, since a fresh
-- environment or CI run may have already recorded this migration as
-- applied — this way it's a safe no-op wherever the earlier migration
-- already ran, and still creates everything correctly if it somehow
-- didn't.

CREATE TABLE IF NOT EXISTS public.action_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- What was done
  focus_area text,
  action_title text NOT NULL,
  action_source text NOT NULL CHECK (action_source IN ('focus_recommendation', 'moment', 'tool', 'track_module', 'skill')),
  source_id text,
  route text,

  -- Before state, normally auto-filled from the latest check-in at the time
  -- of completion rather than re-asked.
  checkin_id uuid REFERENCES public.check_ins(id) ON DELETE SET NULL,
  mood_before smallint,
  stress_before smallint,
  energy_before smallint,
  wellbeing_before smallint,
  emotional_state_before text[] NOT NULL DEFAULT '{}',

  -- After state, optional
  response_text text,
  emotional_state_after text[],
  wellbeing_after smallint,
  found_helpful boolean,

  completed_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_action_completions_user_completed ON public.action_completions (user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_action_completions_user_focus_area ON public.action_completions (user_id, focus_area);
CREATE INDEX IF NOT EXISTS idx_action_completions_user_title ON public.action_completions (user_id, action_title);

ALTER TABLE public.action_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own action completions" ON public.action_completions;
CREATE POLICY "Users can manage own action completions"
  ON public.action_completions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Therapists can view connected client action completions" ON public.action_completions;
CREATE POLICY "Therapists can view connected client action completions"
  ON public.action_completions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = action_completions.user_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );

DROP TRIGGER IF EXISTS set_action_completions_updated_at ON public.action_completions;
CREATE TRIGGER set_action_completions_updated_at
  BEFORE UPDATE ON public.action_completions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
