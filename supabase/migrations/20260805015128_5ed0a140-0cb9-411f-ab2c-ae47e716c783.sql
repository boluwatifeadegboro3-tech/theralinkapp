CREATE TABLE IF NOT EXISTS public.therapist_quick_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL,
  client_id uuid NOT NULL,
  note_type text NOT NULL DEFAULT 'observation',
  session_date date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  note_content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_quick_notes TO authenticated;
GRANT ALL ON public.therapist_quick_notes TO service_role;

ALTER TABLE public.therapist_quick_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists manage their own quick notes"
ON public.therapist_quick_notes
FOR ALL
TO authenticated
USING (therapist_id = auth.uid())
WITH CHECK (therapist_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_therapist_quick_notes_therapist
  ON public.therapist_quick_notes (therapist_id, created_at DESC);

CREATE TRIGGER update_therapist_quick_notes_updated_at
BEFORE UPDATE ON public.therapist_quick_notes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();