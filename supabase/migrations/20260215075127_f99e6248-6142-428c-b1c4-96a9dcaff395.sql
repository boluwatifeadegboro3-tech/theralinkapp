
-- Add reflection columns to spiral_sessions
ALTER TABLE public.spiral_sessions ADD COLUMN reflection_learning text;
ALTER TABLE public.spiral_sessions ADD COLUMN reflection_most_helpful text;

-- Create spiral_followups table
CREATE TABLE public.spiral_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  spiral_session_id uuid REFERENCES public.spiral_sessions(id),
  notify_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  response text,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.spiral_followups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own followups"
  ON public.spiral_followups FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
