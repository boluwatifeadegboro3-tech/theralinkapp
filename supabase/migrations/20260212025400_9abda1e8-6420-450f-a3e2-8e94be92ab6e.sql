
-- Add activity tracking columns for re-engagement emails
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_active_at timestamptz DEFAULT now(),
ADD COLUMN IF NOT EXISTS last_reengagement_email timestamptz;
