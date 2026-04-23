ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS intent_role text,
  ADD COLUMN IF NOT EXISTS professional_title text,
  ADD COLUMN IF NOT EXISTS practice_modality text,
  ADD COLUMN IF NOT EXISTS current_client_count integer,
  ADD COLUMN IF NOT EXISTS between_session_challenges text[],
  ADD COLUMN IF NOT EXISTS referral_source text;