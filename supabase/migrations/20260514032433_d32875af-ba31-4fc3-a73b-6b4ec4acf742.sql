-- captured_moments: one-tap insight/wave/memory capture between sessions
CREATE TABLE public.captured_moments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'text' CHECK (kind IN ('text', 'voice')),
  text text,
  audio_path text,
  audio_transcript text,
  -- if user explicitly pins, audio is NOT auto-deleted at 30 days
  keep_audio_forever boolean NOT NULL DEFAULT false,
  -- optional source ("dashboard_fab", "moment_spiral", "moment_overwhelmed", etc.)
  source text,
  -- whether this entry is shared into the therapist pre-session digest
  is_shared_with_therapist boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_captured_moments_user_created ON public.captured_moments(user_id, created_at DESC);

ALTER TABLE public.captured_moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own captured moments"
ON public.captured_moments FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Therapists may read shared captured moments for their active clients
CREATE POLICY "Therapists read shared captured moments for active clients"
ON public.captured_moments FOR SELECT
USING (
  is_shared_with_therapist = true
  AND EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.client_user_id = captured_moments.user_id
      AND tc.therapist_user_id = auth.uid()
      AND tc.status = 'active'
  )
);

-- pattern_reflections: surfaced background insights ("you mentioned X 5 times this month")
CREATE TABLE public.pattern_reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  body text NOT NULL,
  source_window_start timestamptz,
  source_window_end timestamptz,
  dismissed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_pattern_reflections_user_active
  ON public.pattern_reflections(user_id, created_at DESC)
  WHERE dismissed_at IS NULL;

ALTER TABLE public.pattern_reflections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read their own pattern reflections"
ON public.pattern_reflections FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users dismiss their own pattern reflections"
ON public.pattern_reflections FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- profiles: user-designed daily anchor ritual + body-location preference seed
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS daily_anchor_ritual text;

-- check_ins: optional body location + voice note fields
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS body_location text[],
  ADD COLUMN IF NOT EXISTS audio_path text,
  ADD COLUMN IF NOT EXISTS audio_transcript text,
  ADD COLUMN IF NOT EXISTS keep_audio_forever boolean NOT NULL DEFAULT false;

-- voice-notes private bucket for both check-in and capture audio
INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-notes', 'voice-notes', false)
ON CONFLICT (id) DO NOTHING;

-- Owner-only access. Files MUST be uploaded under {user_id}/...
CREATE POLICY "Users read their own voice notes"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'voice-notes'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users upload their own voice notes"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'voice-notes'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users update their own voice notes"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'voice-notes'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users delete their own voice notes"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'voice-notes'
  AND auth.uid()::text = (storage.foldername(name))[1]
);