ALTER TABLE public.focus_recommendations
  ADD COLUMN IF NOT EXISTS plan_summary text,
  ADD COLUMN IF NOT EXISTS concern text;

ALTER TABLE public.user_tool_entries
  ADD COLUMN IF NOT EXISTS completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS dismissed_at timestamptz;