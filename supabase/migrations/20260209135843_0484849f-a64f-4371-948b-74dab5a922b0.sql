
CREATE TABLE public.spiral_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  thought_dump TEXT,
  selected_action TEXT,
  trigger_tags TEXT[],
  state_stabilised BOOLEAN,
  looped_back BOOLEAN DEFAULT false,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.spiral_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own spiral sessions"
  ON public.spiral_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own spiral sessions"
  ON public.spiral_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own spiral sessions"
  ON public.spiral_sessions FOR UPDATE
  USING (auth.uid() = user_id);
