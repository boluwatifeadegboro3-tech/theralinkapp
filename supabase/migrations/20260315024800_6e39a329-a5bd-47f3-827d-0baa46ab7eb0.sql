
-- Add therapist_currency to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS therapist_currency TEXT DEFAULT 'GBP';

-- Add currency to therapist_applications table
ALTER TABLE public.therapist_applications
  ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'GBP';
