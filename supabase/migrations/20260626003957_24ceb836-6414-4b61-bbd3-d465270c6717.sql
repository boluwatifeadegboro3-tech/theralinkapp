
-- 1. life context on profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS life_context text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS life_context_custom text,
  ADD COLUMN IF NOT EXISTS life_context_updated_at timestamptz;

-- 2. theralink_notices_dismissed
CREATE TABLE IF NOT EXISTS public.theralink_notices_dismissed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notice_key text NOT NULL,
  dismissed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, notice_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.theralink_notices_dismissed TO authenticated;
GRANT ALL ON public.theralink_notices_dismissed TO service_role;
ALTER TABLE public.theralink_notices_dismissed ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own dismissed notices"
  ON public.theralink_notices_dismissed
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. user_memory_items (Memory Engine)
CREATE TABLE IF NOT EXISTS public.user_memory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  source text,                              -- 'check_in' | 'journal' | 'manual' | 'system'
  source_id uuid,
  mentioned_at timestamptz NOT NULL DEFAULT now(),
  remind_at timestamptz,                    -- optional: surface at/after this time
  surfaced_at timestamptz,                  -- when Theralink last reminded the user
  dismissed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_memory_items_user_idx ON public.user_memory_items(user_id, mentioned_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_memory_items TO authenticated;
GRANT ALL ON public.user_memory_items TO service_role;
ALTER TABLE public.user_memory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own memory items"
  ON public.user_memory_items
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
