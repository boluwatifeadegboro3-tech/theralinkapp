
CREATE TABLE public.reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'A reflection',
  q1 text NOT NULL,
  a1 text NOT NULL,
  q2 text,
  a2 text,
  shared_with_therapist boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reflections TO authenticated;
GRANT ALL ON public.reflections TO service_role;
ALTER TABLE public.reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own reflections"
  ON public.reflections FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Therapists view shared client reflections"
  ON public.reflections FOR SELECT
  USING (
    shared_with_therapist = true
    AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = reflections.user_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );
CREATE INDEX idx_reflections_user_created ON public.reflections(user_id, created_at DESC);

CREATE TABLE public.client_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  surfaced_in_digest_at timestamptz,
  viewed_by_therapist_at timestamptz,
  UNIQUE (client_id, kind)
);
GRANT SELECT, INSERT, UPDATE ON public.client_milestones TO authenticated;
GRANT ALL ON public.client_milestones TO service_role;
ALTER TABLE public.client_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clients insert own milestones"
  ON public.client_milestones FOR INSERT
  WITH CHECK (auth.uid() = client_id);
CREATE POLICY "Clients read own milestones"
  ON public.client_milestones FOR SELECT
  USING (auth.uid() = client_id);
CREATE POLICY "Therapists read assigned client milestones"
  ON public.client_milestones FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = client_milestones.client_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );
CREATE POLICY "Therapists mark milestones viewed"
  ON public.client_milestones FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = client_milestones.client_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );
CREATE INDEX idx_milestones_client_kind ON public.client_milestones(client_id, kind);
CREATE INDEX idx_milestones_client_created ON public.client_milestones(client_id, created_at DESC);
