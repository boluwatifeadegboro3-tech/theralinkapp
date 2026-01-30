-- Add columns for daily quote notifications
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS daily_quote_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS last_quote_notification timestamp with time zone;