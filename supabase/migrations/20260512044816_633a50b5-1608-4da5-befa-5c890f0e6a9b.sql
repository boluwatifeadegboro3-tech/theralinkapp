-- Phase 1: Check-in fields
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'guided',
  ADD COLUMN IF NOT EXISTS free_text text,
  ADD COLUMN IF NOT EXISTS prompt_id text,
  ADD COLUMN IF NOT EXISTS prompt_response text,
  ADD COLUMN IF NOT EXISTS helped_response text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'check_ins_mode_check'
  ) THEN
    ALTER TABLE public.check_ins
      ADD CONSTRAINT check_ins_mode_check CHECK (mode IN ('guided','dump','voice'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'check_free_text_len'
  ) THEN
    ALTER TABLE public.check_ins
      ADD CONSTRAINT check_free_text_len CHECK (free_text IS NULL OR char_length(free_text) <= 2000);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'check_prompt_response_len'
  ) THEN
    ALTER TABLE public.check_ins
      ADD CONSTRAINT check_prompt_response_len CHECK (prompt_response IS NULL OR char_length(prompt_response) <= 1000);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'check_helped_response_len'
  ) THEN
    ALTER TABLE public.check_ins
      ADD CONSTRAINT check_helped_response_len CHECK (helped_response IS NULL OR char_length(helped_response) <= 500);
  END IF;
END$$;

-- Phase 3: Life experience categories on profile
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS life_experiences jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS life_experiences_prompted_at timestamptz;

-- Phase 4: Pre-session digests
CREATE TABLE IF NOT EXISTS public.pre_session_digests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_booking_id uuid NOT NULL,
  therapist_user_id uuid NOT NULL,
  client_user_id uuid NOT NULL,
  narrative text NOT NULL,
  themes text[] NOT NULL DEFAULT '{}',
  risk_summary text,
  generated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_booking_id)
);
ALTER TABLE public.pre_session_digests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Therapists view own digests" ON public.pre_session_digests;
CREATE POLICY "Therapists view own digests"
  ON public.pre_session_digests FOR SELECT TO authenticated
  USING (therapist_user_id = auth.uid());

-- Phase 4: Themes per check-in
CREATE TABLE IF NOT EXISTS public.check_in_themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_in_id uuid NOT NULL REFERENCES public.check_ins(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  theme text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_check_in_themes_user_theme ON public.check_in_themes(user_id, theme);
CREATE INDEX IF NOT EXISTS idx_check_in_themes_check_in ON public.check_in_themes(check_in_id);
ALTER TABLE public.check_in_themes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own themes" ON public.check_in_themes;
CREATE POLICY "Users view own themes"
  ON public.check_in_themes FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Therapists view connected client themes" ON public.check_in_themes;
CREATE POLICY "Therapists view connected client themes"
  ON public.check_in_themes FOR SELECT TO authenticated
  USING (public.therapist_can_view_client(auth.uid(), user_id));

-- Phase 2/4: Safeguarding alerts (client-initiated from Spiraling modal)
CREATE TABLE IF NOT EXISTS public.safeguarding_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_user_id uuid NOT NULL,
  therapist_user_id uuid NOT NULL,
  source text NOT NULL DEFAULT 'client_initiated',
  note text,
  reviewed_at timestamptz,
  reviewed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.safeguarding_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clients create their own alerts" ON public.safeguarding_alerts;
CREATE POLICY "Clients create their own alerts"
  ON public.safeguarding_alerts FOR INSERT TO authenticated
  WITH CHECK (client_user_id = auth.uid());
DROP POLICY IF EXISTS "Therapists view their alerts" ON public.safeguarding_alerts;
CREATE POLICY "Therapists view their alerts"
  ON public.safeguarding_alerts FOR SELECT TO authenticated
  USING (therapist_user_id = auth.uid());
DROP POLICY IF EXISTS "Clients view own alerts" ON public.safeguarding_alerts;
CREATE POLICY "Clients view own alerts"
  ON public.safeguarding_alerts FOR SELECT TO authenticated
  USING (client_user_id = auth.uid());
DROP POLICY IF EXISTS "Therapists update their alerts" ON public.safeguarding_alerts;
CREATE POLICY "Therapists update their alerts"
  ON public.safeguarding_alerts FOR UPDATE TO authenticated
  USING (therapist_user_id = auth.uid());

-- Phase 2: Memory of progress narrative cache
CREATE TABLE IF NOT EXISTS public.user_memory_narratives (
  user_id uuid PRIMARY KEY,
  narrative text NOT NULL,
  generated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_memory_narratives ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own narrative" ON public.user_memory_narratives;
CREATE POLICY "Users read own narrative"
  ON public.user_memory_narratives FOR SELECT TO authenticated
  USING (user_id = auth.uid());