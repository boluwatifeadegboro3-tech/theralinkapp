
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS custom_focus_areas text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS focus_areas_updated_at timestamptz;
