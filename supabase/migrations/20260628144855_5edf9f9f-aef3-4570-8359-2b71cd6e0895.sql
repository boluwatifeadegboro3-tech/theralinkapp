
-- ============ user_memory_facts ============
CREATE TABLE public.user_memory_facts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- person | event | trigger | win | worry | routine | preference | coping | identity | value
  kind TEXT NOT NULL,
  -- 'stable' = long-term identity, 'active' = current life event with expiry
  scope TEXT NOT NULL DEFAULT 'active' CHECK (scope IN ('stable','active')),
  subject TEXT NOT NULL,
  detail TEXT,
  -- for kind=person: { relationship, sentiment }
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  source_type TEXT,
  source_id UUID,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  mention_count INTEGER NOT NULL DEFAULT 1,
  -- 'observed' | 'likely' | 'hypothesis'
  certainty TEXT NOT NULL DEFAULT 'observed' CHECK (certainty IN ('observed','likely','hypothesis')),
  -- 0..1 model confidence
  confidence NUMERIC(3,2) NOT NULL DEFAULT 0.7,
  -- 1..10 importance score (life events high, mundane low)
  importance INTEGER NOT NULL DEFAULT 5 CHECK (importance BETWEEN 1 AND 10),
  user_pinned BOOLEAN NOT NULL DEFAULT false,
  user_forgotten BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_memory_facts_user_active ON public.user_memory_facts
  (user_id, user_forgotten, importance DESC, last_seen_at DESC);
CREATE INDEX idx_memory_facts_kind ON public.user_memory_facts (user_id, kind);
CREATE UNIQUE INDEX uniq_memory_facts_dedupe ON public.user_memory_facts
  (user_id, kind, lower(subject));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_memory_facts TO authenticated;
GRANT ALL ON public.user_memory_facts TO service_role;
ALTER TABLE public.user_memory_facts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own memory facts" ON public.user_memory_facts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users update own memory facts" ON public.user_memory_facts
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own memory facts" ON public.user_memory_facts
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
-- inserts come from service role (edge function); no client insert policy.

-- ============ user_intelligence_profile ============
CREATE TABLE public.user_intelligence_profile (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  mood_trend_14d TEXT,                   -- improving | stable | declining | mixed
  stress_trend_14d TEXT,
  sleep_trend_14d TEXT,
  anxiety_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,    -- [{trigger, count, certainty}]
  frequent_people JSONB NOT NULL DEFAULT '[]'::jsonb,     -- [{name, relationship, sentiment, count}]
  top_worries JSONB NOT NULL DEFAULT '[]'::jsonb,         -- [{worry, count, certainty}]
  recent_wins JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_coping JSONB NOT NULL DEFAULT '[]'::jsonb,
  energy_pattern TEXT,                   -- morning | evening | mixed | unclear
  struggle_windows JSONB NOT NULL DEFAULT '[]'::jsonb,    -- [{label, certainty}]
  thrives_when JSONB NOT NULL DEFAULT '[]'::jsonb,
  drains_when JSONB NOT NULL DEFAULT '[]'::jsonb,
  signal_count INTEGER NOT NULL DEFAULT 0,
  last_rebuilt_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.user_intelligence_profile TO authenticated;
GRANT ALL ON public.user_intelligence_profile TO service_role;
ALTER TABLE public.user_intelligence_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own intelligence profile" ON public.user_intelligence_profile
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
-- writes only via service role.

-- ============ thera_discoveries ============
CREATE TABLE public.thera_discoveries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,                    -- pattern | win | gap | risk | weekly
  body TEXT NOT NULL,
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb,    -- { facts:[], counts:{}, window_days }
  certainty TEXT NOT NULL DEFAULT 'observed' CHECK (certainty IN ('observed','likely','hypothesis')),
  confidence NUMERIC(3,2) NOT NULL DEFAULT 0.7,
  week_of DATE,
  surfaced_at TIMESTAMPTZ,
  dismissed BOOLEAN NOT NULL DEFAULT false,
  user_marked_inaccurate BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_discoveries_user_active ON public.thera_discoveries
  (user_id, dismissed, user_marked_inaccurate, created_at DESC);

GRANT SELECT, UPDATE ON public.thera_discoveries TO authenticated;
GRANT ALL ON public.thera_discoveries TO service_role;
ALTER TABLE public.thera_discoveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own discoveries" ON public.thera_discoveries
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users update own discoveries (dismiss/inaccurate)" ON public.thera_discoveries
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ updated_at triggers ============
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER trg_memory_facts_touch BEFORE UPDATE ON public.user_memory_facts
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_intel_profile_touch BEFORE UPDATE ON public.user_intelligence_profile
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
