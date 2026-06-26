
-- Today's Focus v3: split into time anchor + adaptive extension
ALTER TABLE public.daily_focus
  ADD COLUMN IF NOT EXISTS time_band TEXT,
  ADD COLUMN IF NOT EXISTS anchor TEXT,
  ADD COLUMN IF NOT EXISTS extension TEXT;

-- Drop old unique on (user_id, focus_date) if present; recreate per band.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.daily_focus'::regclass AND contype = 'u'
  LOOP
    EXECUTE format('ALTER TABLE public.daily_focus DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS daily_focus_user_date_band_uq
  ON public.daily_focus (user_id, focus_date, COALESCE(time_band, 'all'));

-- Theralink Notices: surfaced log for cooldown bookkeeping
CREATE TABLE IF NOT EXISTS public.theralink_notices_surfaced (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notice_key TEXT NOT NULL,
  surfaced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.theralink_notices_surfaced TO authenticated;
GRANT ALL ON public.theralink_notices_surfaced TO service_role;

ALTER TABLE public.theralink_notices_surfaced ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own surfaced notices"
  ON public.theralink_notices_surfaced FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can log their own surfaced notices"
  ON public.theralink_notices_surfaced FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS theralink_notices_surfaced_user_time_idx
  ON public.theralink_notices_surfaced (user_id, surfaced_at DESC);
