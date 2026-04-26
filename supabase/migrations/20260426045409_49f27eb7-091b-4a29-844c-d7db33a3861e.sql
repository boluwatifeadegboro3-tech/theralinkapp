-- 1. Add optional age_range to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age_range text;

-- 2. Create anonymized check-in metadata table
CREATE TABLE IF NOT EXISTS public.check_in_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checkin_id uuid NOT NULL UNIQUE REFERENCES public.check_ins(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  region text,
  age_range text,
  therapy_type text,
  track_focus text
);

CREATE INDEX IF NOT EXISTS idx_check_in_metadata_created_at
  ON public.check_in_metadata(created_at);
CREATE INDEX IF NOT EXISTS idx_check_in_metadata_region
  ON public.check_in_metadata(region);

-- 3. RLS
ALTER TABLE public.check_in_metadata ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view metadata for own check-ins"
  ON public.check_in_metadata
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.check_ins c
      WHERE c.id = check_in_metadata.checkin_id
        AND c.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert metadata for own check-ins"
  ON public.check_in_metadata
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.check_ins c
      WHERE c.id = check_in_metadata.checkin_id
        AND c.user_id = auth.uid()
    )
  );

-- 4. Trigger function: populate anonymized metadata on each new check-in
CREATE OR REPLACE FUNCTION public.populate_check_in_metadata()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_region text;
  v_age_range text;
  v_therapy_type text;
  v_track_focus text;
BEGIN
  SELECT
    p.country,
    p.age_range,
    CASE
      WHEN p.support_preference IS NOT NULL THEN p.support_preference
      WHEN p.intent_role = 'therapist' THEN 'with_therapist'
      ELSE 'self_guided'
    END,
    COALESCE(
      (SELECT t.name FROM tracks t
        JOIN user_track_progress utp ON utp.track_id = t.id
        WHERE utp.user_id = NEW.user_id AND utp.is_active = true LIMIT 1),
      (CASE WHEN p.support_goals IS NOT NULL AND array_length(p.support_goals, 1) > 0
            THEN p.support_goals[1] ELSE NULL END)
    )
  INTO v_region, v_age_range, v_therapy_type, v_track_focus
  FROM profiles p
  WHERE p.id = NEW.user_id;

  INSERT INTO public.check_in_metadata
    (checkin_id, created_at, region, age_range, therapy_type, track_focus)
  VALUES
    (NEW.id, NEW.created_at, v_region, COALESCE(v_age_range, 'unknown'),
     COALESCE(v_therapy_type, 'unknown'), v_track_focus)
  ON CONFLICT (checkin_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_populate_check_in_metadata ON public.check_ins;
CREATE TRIGGER trg_populate_check_in_metadata
  AFTER INSERT ON public.check_ins
  FOR EACH ROW
  EXECUTE FUNCTION public.populate_check_in_metadata();