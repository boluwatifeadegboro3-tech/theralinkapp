-- Connect Focus Area actions to check-ins: one shared record per completed
-- action, capturing the emotional/wellbeing state before (auto-filled from
-- the user's most recent check-in) and, optionally, after — plus whether the
-- user found it helpful. This is the "what tends to help this person" table
-- that the check-in, focus, tools/tracks and wellbeing pages all read from.

CREATE TABLE public.action_completions (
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

CREATE INDEX idx_action_completions_user_completed ON public.action_completions (user_id, completed_at DESC);
CREATE INDEX idx_action_completions_user_focus_area ON public.action_completions (user_id, focus_area);
CREATE INDEX idx_action_completions_user_title ON public.action_completions (user_id, action_title);

ALTER TABLE public.action_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own action completions"
  ON public.action_completions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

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

CREATE TRIGGER set_action_completions_updated_at
  BEFORE UPDATE ON public.action_completions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
