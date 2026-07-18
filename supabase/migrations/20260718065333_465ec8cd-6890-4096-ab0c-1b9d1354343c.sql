CREATE OR REPLACE FUNCTION public.seed_pulse_settings_for_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.pulse_settings (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS seed_pulse_settings_after_user_insert ON auth.users;
CREATE TRIGGER seed_pulse_settings_after_user_insert
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.seed_pulse_settings_for_new_user();