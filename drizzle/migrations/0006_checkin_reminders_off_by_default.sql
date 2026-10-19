ALTER TABLE public.user_preferences ALTER COLUMN checkin_reminder_enabled SET DEFAULT false;
ALTER TABLE public.user_preferences ALTER COLUMN push_daily_reminder SET DEFAULT false;
UPDATE public.user_preferences SET checkin_reminder_enabled = false, push_daily_reminder = false;