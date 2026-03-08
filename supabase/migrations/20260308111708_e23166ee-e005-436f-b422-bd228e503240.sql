CREATE TABLE IF NOT EXISTS public.therapist_session_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL,
  session_type text NOT NULL DEFAULT 'follow-up',
  note_type text,
  session_date date NOT NULL DEFAULT CURRENT_DATE,
  note_content text,
  content text,
  key_themes text[] DEFAULT '{}',
  action_items text[] DEFAULT '{}',
  next_session_focus text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.therapist_session_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists manage own session notes"
  ON public.therapist_session_notes FOR ALL TO authenticated
  USING (therapist_id = auth.uid())
  WITH CHECK (therapist_id = auth.uid());

CREATE INDEX idx_tsn_therapist_id ON public.therapist_session_notes (therapist_id);
CREATE INDEX idx_tsn_client_id ON public.therapist_session_notes (client_id);
CREATE INDEX idx_tsn_created_at ON public.therapist_session_notes (created_at DESC);