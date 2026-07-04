
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS short_bio text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS session_format text CHECK (session_format IN ('online','in_person','both')),
  ADD COLUMN IF NOT EXISTS languages text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS accepting_new_clients boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS pronouns text,
  ADD COLUMN IF NOT EXISTS qualifications text,
  ADD COLUMN IF NOT EXISTS years_experience integer,
  ADD COLUMN IF NOT EXISTS session_fee_min numeric,
  ADD COLUMN IF NOT EXISTS session_fee_max numeric,
  ADD COLUMN IF NOT EXISTS sliding_scale boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS typical_availability text,
  ADD COLUMN IF NOT EXISTS show_accreditation_public boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS registration_number_verified_at timestamptz;
