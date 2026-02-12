
ALTER TABLE public.user_preferences
  ADD COLUMN morning_stabilization_enabled boolean DEFAULT true,
  ADD COLUMN midday_reset_enabled boolean DEFAULT false,
  ADD COLUMN night_intercept_enabled boolean DEFAULT true;
