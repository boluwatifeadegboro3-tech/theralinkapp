
-- 1. Enums
DO $$ BEGIN
  CREATE TYPE public.therapist_between_session_model AS ENUM ('pre_session_only','reviews_summaries','occasional','per_client');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.therapist_review_cadence AS ENUM ('before_appointments','weekly','on_demand','never');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. profiles: therapist boundary fields
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS between_session_model public.therapist_between_session_model,
  ADD COLUMN IF NOT EXISTS review_cadence public.therapist_review_cadence,
  ADD COLUMN IF NOT EXISTS boundaries_public_note text,
  ADD COLUMN IF NOT EXISTS boundaries_configured_at timestamptz,
  ADD COLUMN IF NOT EXISTS therapist_agreement_accepted_at timestamptz;

-- 3. therapist_clients: per-client overrides
ALTER TABLE public.therapist_clients
  ADD COLUMN IF NOT EXISTS review_cadence_override public.therapist_review_cadence,
  ADD COLUMN IF NOT EXISTS sharing_default_by_therapist boolean NOT NULL DEFAULT false;

-- 4. check_ins & reflections: session summary opt-in + default private going forward
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS session_summary_include boolean NOT NULL DEFAULT false;

ALTER TABLE public.check_ins
  ALTER COLUMN is_shared_with_therapist SET DEFAULT false;

ALTER TABLE public.reflections
  ADD COLUMN IF NOT EXISTS session_summary_include boolean NOT NULL DEFAULT false;

-- reflections may have differently-named share column; guard both
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='reflections' AND column_name='shared_with_therapist') THEN
    EXECUTE 'ALTER TABLE public.reflections ALTER COLUMN shared_with_therapist SET DEFAULT false';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='reflections' AND column_name='is_shared_with_therapist') THEN
    EXECUTE 'ALTER TABLE public.reflections ALTER COLUMN is_shared_with_therapist SET DEFAULT false';
  END IF;
END $$;

-- 5. session_summaries
CREATE TABLE IF NOT EXISTS public.session_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL,
  client_user_id uuid NOT NULL,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  shared_entry_ids uuid[] NOT NULL DEFAULT '{}',
  suggested_topics text[] NOT NULL DEFAULT '{}',
  generated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_session_summaries_therapist ON public.session_summaries(therapist_user_id, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_session_summaries_pair ON public.session_summaries(therapist_user_id, client_user_id, generated_at DESC);

GRANT SELECT ON public.session_summaries TO authenticated;
GRANT ALL ON public.session_summaries TO service_role;

ALTER TABLE public.session_summaries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Therapists view their own session summaries" ON public.session_summaries;
CREATE POLICY "Therapists view their own session summaries"
  ON public.session_summaries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = therapist_user_id);

DROP POLICY IF EXISTS "Service role manages session summaries" ON public.session_summaries;
CREATE POLICY "Service role manages session summaries"
  ON public.session_summaries
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 6. updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_session_summaries_updated_at ON public.session_summaries;
CREATE TRIGGER update_session_summaries_updated_at
  BEFORE UPDATE ON public.session_summaries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
