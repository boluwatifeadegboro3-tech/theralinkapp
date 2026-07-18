-- Thera Pulse: adaptive micro EMA/EMI prompts throughout the day.

-- 1) Per-user Pulse preferences
CREATE TABLE IF NOT EXISTS public.pulse_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  frequency text NOT NULL DEFAULT 'balanced' CHECK (frequency IN ('off','gentle','balanced','active')),
  quiet_start_hour smallint NOT NULL DEFAULT 22 CHECK (quiet_start_hour BETWEEN 0 AND 23),
  quiet_end_hour   smallint NOT NULL DEFAULT 8  CHECK (quiet_end_hour   BETWEEN 0 AND 23),
  timezone text,
  push_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pulse_settings TO authenticated;
GRANT ALL ON public.pulse_settings TO service_role;
ALTER TABLE public.pulse_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pulse_settings" ON public.pulse_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2) Scheduled pulse prompts (inserted by the scheduler edge function).
CREATE TABLE IF NOT EXISTS public.pulse_prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt_key text NOT NULL,
  prompt_text text NOT NULL,
  kind text NOT NULL DEFAULT 'emotional' CHECK (kind IN ('emotional','behavioral','reflective','somatic','connection')),
  dimension text,               -- links to wellbeing_dimensions.dimension when relevant
  scale_min smallint NOT NULL DEFAULT 1,
  scale_max smallint NOT NULL DEFAULT 5,
  scale_low_label text,
  scale_high_label text,
  scheduled_for timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '6 hours'),
  sent_at timestamptz,
  answered_at timestamptz,
  answer_scale smallint,
  answer_text text,
  dismissed_at timestamptz,
  followup_action_key text,     -- optional key from insight_actions to offer next
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pulse_prompts TO authenticated;
GRANT ALL ON public.pulse_prompts TO service_role;
ALTER TABLE public.pulse_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pulse_prompts" ON public.pulse_prompts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS pulse_prompts_active_idx
  ON public.pulse_prompts (user_id, expires_at DESC)
  WHERE answered_at IS NULL AND dismissed_at IS NULL;

-- 3) updated_at trigger for pulse_settings
CREATE OR REPLACE FUNCTION public.pulse_settings_touch()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS pulse_settings_touch_t ON public.pulse_settings;
CREATE TRIGGER pulse_settings_touch_t
  BEFORE UPDATE ON public.pulse_settings
  FOR EACH ROW EXECUTE FUNCTION public.pulse_settings_touch();