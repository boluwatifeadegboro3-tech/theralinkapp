ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_pronouns text,
  ADD COLUMN IF NOT EXISTS public_qualifications text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS public_years_experience integer,
  ADD COLUMN IF NOT EXISTS public_fee_amount numeric,
  ADD COLUMN IF NOT EXISTS public_fee_currency text,
  ADD COLUMN IF NOT EXISTS public_sliding_scale boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS public_availability text[] DEFAULT '{}'::text[];