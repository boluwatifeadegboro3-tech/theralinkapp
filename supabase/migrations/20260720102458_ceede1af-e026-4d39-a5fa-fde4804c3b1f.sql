-- Thera Pulse: conversational responses table + prompt conversation columns
CREATE TABLE IF NOT EXISTS public.pulse_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt_id uuid REFERENCES public.pulse_prompts(id) ON DELETE SET NULL,
  conversation_id uuid NOT NULL,
  step int NOT NULL DEFAULT 0,
  question text NOT NULL,
  question_key text NOT NULL,
  answer_value int,
  answer_label text,
  answer_tags text[] DEFAULT '{}',
  mood_int int,
  recovery_score int,
  related_checkin_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pulse_responses TO authenticated;
GRANT ALL ON public.pulse_responses TO service_role;

ALTER TABLE public.pulse_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own pulse responses"
  ON public.pulse_responses FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Therapists can read their connected clients' pulse responses
CREATE POLICY "Therapists read connected clients pulse responses"
  ON public.pulse_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = pulse_responses.user_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );

CREATE INDEX IF NOT EXISTS idx_pulse_responses_user_created
  ON public.pulse_responses(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pulse_responses_question_key
  ON public.pulse_responses(user_id, question_key, created_at DESC);

-- Extend pulse_prompts to support multi-step conversations
ALTER TABLE public.pulse_prompts
  ADD COLUMN IF NOT EXISTS conversation_id uuid,
  ADD COLUMN IF NOT EXISTS step int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS parent_response_id uuid REFERENCES public.pulse_responses(id) ON DELETE SET NULL;
