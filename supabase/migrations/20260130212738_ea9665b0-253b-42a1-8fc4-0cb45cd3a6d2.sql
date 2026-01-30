-- Add daily_quote_enabled to user_preferences table where other notification settings live
ALTER TABLE public.user_preferences
ADD COLUMN IF NOT EXISTS daily_quote_enabled boolean DEFAULT true;