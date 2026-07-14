
CREATE TABLE public.focus_action_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'real_life','habit','regulation','reflection','mindfulness',
    'physical','social','rest','productivity','theralink_tool'
  )),
  triggers TEXT[] NOT NULL DEFAULT '{}',
  time_bands TEXT[] NOT NULL DEFAULT '{any}',
  intensity SMALLINT NOT NULL DEFAULT 1 CHECK (intensity BETWEEN 1 AND 3),
  duration_min SMALLINT,
  evidence_tag TEXT,
  route TEXT,
  weight REAL NOT NULL DEFAULT 1.0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.focus_action_library TO authenticated;
GRANT ALL ON public.focus_action_library TO service_role;

ALTER TABLE public.focus_action_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone signed in can read active actions"
  ON public.focus_action_library FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins manage action library"
  ON public.focus_action_library FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_focus_action_library_active ON public.focus_action_library(is_active);
CREATE INDEX idx_focus_action_library_triggers ON public.focus_action_library USING GIN (triggers);
CREATE INDEX idx_focus_action_library_time_bands ON public.focus_action_library USING GIN (time_bands);

CREATE TABLE public.focus_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  focus_date DATE NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  slot TEXT NOT NULL CHECK (slot IN ('right_now','later_today','tonight')),
  action_id UUID REFERENCES public.focus_action_library(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT,
  reason TEXT,
  route TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','skipped','saved','replaced')),
  rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
  note TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.focus_recommendations TO authenticated;
GRANT ALL ON public.focus_recommendations TO service_role;

ALTER TABLE public.focus_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own focus recommendations"
  ON public.focus_recommendations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own focus recommendations"
  ON public.focus_recommendations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own focus recommendations"
  ON public.focus_recommendations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own focus recommendations"
  ON public.focus_recommendations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_focus_recs_user_date ON public.focus_recommendations(user_id, focus_date DESC);
CREATE UNIQUE INDEX idx_focus_recs_user_date_slot ON public.focus_recommendations(user_id, focus_date, slot);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_focus_action_library_updated
  BEFORE UPDATE ON public.focus_action_library
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TRIGGER trg_focus_recommendations_updated
  BEFORE UPDATE ON public.focus_recommendations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.focus_action_library
  (title, body, category, triggers, time_bands, intensity, duration_min, evidence_tag, route) VALUES
('Step outside for five minutes', 'Step outside and focus on what you can hear around you. Let your nervous system reset before doing anything else.', 'real_life', ARRAY['anxiety','overwhelm'], ARRAY['right_now','later_today'], 1, 5, 'grounding', NULL),
('Drink a glass of water', 'Drink a full glass of water before checking your phone again. Simple, physical, immediate.', 'physical', ARRAY['anxiety','stress','overwhelm'], ARRAY['right_now','any'], 1, 1, 'somatic', NULL),
('Delay big decisions', 'Delay any major decisions until you have had a chance to slow down. Give yourself an hour.', 'real_life', ARRAY['anxiety','overthinking'], ARRAY['right_now'], 1, NULL, 'cognitive-defusion', NULL),
('Short walk without headphones', 'Take a ten minute walk without headphones. Notice five things you can see.', 'physical', ARRAY['anxiety','stress','low_mood'], ARRAY['later_today'], 2, 10, 'behavioural-activation', NULL),
('Reply to one avoided message', 'Reply to one message you have been avoiding. One is enough for today.', 'social', ARRAY['anxiety','avoidance'], ARRAY['later_today'], 2, 5, 'exposure', NULL),
('Challenge the anxious thought', 'Write down the thought that is making you anxious and ask whether it is completely true.', 'reflection', ARRAY['anxiety','overthinking'], ARRAY['later_today','any'], 2, 10, 'cbt', '/journal'),
('Screens off before bed', 'Put screens away for 30 minutes before bed. Read, stretch, or sit quietly instead.', 'habit', ARRAY['anxiety','sleep','overthinking'], ARRAY['tonight'], 1, 30, 'sleep-hygiene', NULL),
('One thing better than expected', 'Think of one thing that went better than expected today. Small counts.', 'reflection', ARRAY['anxiety','low_mood'], ARRAY['tonight'], 1, 5, 'positive-recall', NULL),
('Talk it through with Thera', 'If your mind is still racing, Thera can help you process what is on your mind.', 'theralink_tool', ARRAY['anxiety','overthinking'], ARRAY['tonight','any'], 1, 10, 'ai-companion', '/chat'),
('Box breathing for two minutes', 'Try box breathing: in for four, hold four, out for four, hold four. Repeat for two minutes.', 'regulation', ARRAY['anxiety','stress','panic'], ARRAY['right_now','any'], 1, 2, 'vagal-tone', NULL),
('Finish one important task', 'Finish one important task instead of trying to complete everything today.', 'productivity', ARRAY['burnout','overwhelm','work_stress'], ARRAY['later_today'], 2, NULL, 'prioritisation', NULL),
('Lunch away from your desk', 'Take your lunch somewhere other than your workspace today.', 'habit', ARRAY['burnout','work_stress'], ARRAY['later_today'], 1, 30, 'restorative-break', NULL),
('Ten unproductive minutes', 'Spend ten minutes doing something that is not productive. No goal, no output.', 'rest', ARRAY['burnout'], ARRAY['later_today','any'], 1, 10, 'restorative-rest', NULL),
('Bed thirty minutes earlier', 'Go to bed thirty minutes earlier tonight. Just once.', 'habit', ARRAY['burnout','sleep','low_energy'], ARRAY['tonight'], 1, NULL, 'sleep-hygiene', NULL),
('Leave work on time', 'Stop working at your normal end time today, even if things are unfinished.', 'real_life', ARRAY['burnout','work_stress'], ARRAY['later_today'], 2, NULL, 'boundary-setting', NULL),
('Do something enjoyable without guilt', 'Do one thing you enjoy today without justifying it as productive.', 'real_life', ARRAY['burnout','low_mood'], ARRAY['later_today','tonight'], 1, 20, 'behavioural-activation', NULL),
('Open the curtains', 'Open your curtains as soon as possible. Light exposure genuinely helps.', 'physical', ARRAY['low_mood','sleep'], ARRAY['right_now'], 1, 1, 'light-therapy', NULL),
('Fifteen minutes outside', 'Spend fifteen minutes outside, even in the garden or on a balcony.', 'physical', ARRAY['low_mood','anxiety'], ARRAY['later_today'], 1, 15, 'behavioural-activation', NULL),
('Play a song that lifts you', 'Play a song that usually improves your mood. Let yourself notice the shift.', 'real_life', ARRAY['low_mood'], ARRAY['right_now','later_today'], 1, 5, 'mood-repair', NULL),
('Reach out to someone you trust', 'Send a short message to someone you trust. It does not need to be deep.', 'social', ARRAY['low_mood','loneliness'], ARRAY['later_today'], 2, 5, 'connection', NULL),
('Eat something nourishing', 'Have a proper meal today, not just snacks or coffee.', 'physical', ARRAY['low_mood','low_energy','burnout'], ARRAY['later_today','any'], 1, NULL, 'basic-needs', NULL),
('One small win to notice', 'Notice one small thing you did today, however small. Write it down if it helps.', 'reflection', ARRAY['low_mood'], ARRAY['tonight'], 1, 5, 'positive-recall', NULL),
('One next step, not the whole problem', 'Decide on one next step instead of trying to solve the whole problem.', 'real_life', ARRAY['overthinking','anxiety','work_stress'], ARRAY['right_now','later_today'], 2, 5, 'problem-solving', NULL),
('Ten minute worry window', 'Give yourself ten minutes to worry fully. When the timer ends, move to something else.', 'regulation', ARRAY['overthinking','anxiety'], ARRAY['later_today','any'], 2, 10, 'worry-postponement', NULL),
('Three facts, not assumptions', 'Write down three facts about the situation instead of assumptions.', 'reflection', ARRAY['overthinking','anxiety'], ARRAY['later_today','any'], 2, 10, 'cbt', '/journal'),
('Name it to tame it', 'Name what you are actually feeling in one word. Anger, fear, sadness, envy. Naming reduces its grip.', 'mindfulness', ARRAY['overthinking','anxiety','low_mood'], ARRAY['right_now','any'], 1, 2, 'affect-labelling', NULL),
('Do not reply while emotional', 'Wait until you are calmer before replying. Nothing important will be lost in an hour.', 'real_life', ARRAY['relationship_stress','anger'], ARRAY['right_now'], 2, NULL, 'emotion-regulation', NULL),
('Decide the outcome first', 'Think about what outcome you actually want from the conversation before starting it.', 'reflection', ARRAY['relationship_stress'], ARRAY['later_today','any'], 2, 10, 'assertive-communication', NULL),
('Draft what you want to say', 'If it helps, draft what you would like to say. You do not have to send it.', 'reflection', ARRAY['relationship_stress'], ARRAY['later_today'], 2, 15, 'assertive-communication', '/journal'),
('Pick your three most important tasks', 'Choose the three most important tasks today. Ignore the rest until those are done.', 'productivity', ARRAY['work_stress','overwhelm'], ARRAY['right_now','later_today'], 2, 5, 'prioritisation', NULL),
('Five minute break each hour', 'Take a five minute break every hour today. Stand up, look away from the screen.', 'habit', ARRAY['work_stress','burnout'], ARRAY['later_today'], 1, 5, 'micro-recovery', NULL),
('Celebrate one completed task', 'Notice one meaningful task you completed today. That is worth something.', 'reflection', ARRAY['work_stress','low_mood'], ARRAY['tonight'], 1, 3, 'positive-recall', NULL),
('Message one trusted person', 'Reach out to one person you trust today, even briefly.', 'social', ARRAY['loneliness','low_mood'], ARRAY['later_today'], 2, 5, 'connection', NULL),
('Be around people', 'Spend some time somewhere around other people, even without interacting. A cafe, a park.', 'social', ARRAY['loneliness'], ARRAY['later_today'], 2, 30, 'social-presence', NULL),
('Recall one good interaction', 'Reflect on one positive interaction from the past week. What made it feel good?', 'reflection', ARRAY['loneliness','low_mood'], ARRAY['tonight'], 1, 5, 'positive-recall', NULL),
('One thing at a time', 'Pick one thing to do next. Just one. Ignore the rest for the next twenty minutes.', 'real_life', ARRAY['overwhelm','work_stress','overthinking'], ARRAY['right_now'], 1, 20, 'single-tasking', NULL),
('Two minute grounding', 'Notice five things you can see, four you can hear, three you can touch, two you can smell, one you can taste.', 'mindfulness', ARRAY['overwhelm','anxiety','panic'], ARRAY['right_now'], 1, 2, 'grounding', '/emergency-calm'),
('Write the mental list', 'Get the mental list out of your head and onto paper. You will think more clearly.', 'reflection', ARRAY['overwhelm','overthinking'], ARRAY['right_now','later_today'], 1, 5, 'externalisation', NULL),
('Wind down for thirty minutes', 'Give yourself thirty minutes of wind-down before bed. Dim lights, no screens.', 'habit', ARRAY['sleep','anxiety'], ARRAY['tonight'], 1, 30, 'sleep-hygiene', NULL),
('4-7-8 breathing at bedtime', 'In bed, breathe in for four, hold for seven, out for eight. Repeat four times.', 'regulation', ARRAY['sleep','anxiety','overthinking'], ARRAY['tonight'], 1, 5, 'vagal-tone', NULL),
('Park tomorrow on paper', 'Write down anything you are worried about for tomorrow. It will still be there in the morning.', 'reflection', ARRAY['sleep','overthinking','anxiety'], ARRAY['tonight'], 1, 5, 'worry-postponement', '/journal'),
('Let yourself feel it', 'Give yourself twenty minutes to feel what you are feeling. Grief moves when it is allowed to.', 'regulation', ARRAY['grief','low_mood'], ARRAY['later_today','any'], 2, 20, 'acceptance', NULL),
('One nourishing basic', 'Do one small basic thing today: eat properly, drink water, shower. That is enough.', 'physical', ARRAY['grief','low_mood','burnout'], ARRAY['later_today','any'], 1, NULL, 'basic-needs', NULL),
('Reach out to one safe person', 'Message one person who feels safe. You do not have to explain anything.', 'social', ARRAY['grief','loneliness','low_mood'], ARRAY['later_today'], 2, 5, 'connection', NULL),
('Sixty second body scan', 'Close your eyes for sixty seconds and notice where in your body you feel tension.', 'mindfulness', ARRAY['stress','anxiety','overwhelm'], ARRAY['right_now','any'], 1, 1, 'interoception', NULL),
('Stretch for two minutes', 'Stand up and stretch for two minutes. Neck, shoulders, back.', 'physical', ARRAY['stress','burnout','low_energy'], ARRAY['right_now','any'], 1, 2, 'somatic', NULL),
('Cold water on your wrists', 'Run cold water on the inside of your wrists for thirty seconds. It downshifts your nervous system.', 'regulation', ARRAY['anxiety','panic','anger'], ARRAY['right_now'], 1, 1, 'diving-reflex', '/tools/cold-reset'),
('Write one line about today', 'Write one sentence about how today has actually landed for you.', 'reflection', ARRAY['low_mood','overwhelm','any'], ARRAY['tonight','any'], 1, 3, 'reflective-writing', '/journal'),
('Notice one protective factor', 'Name one thing or person that has helped you get through this week.', 'reflection', ARRAY['low_mood','grief','loneliness'], ARRAY['tonight','any'], 1, 5, 'strengths-based', NULL),
('Two minute evening ritual', 'Take two minutes tonight to intentionally close the day. A short evening ritual.', 'habit', ARRAY['sleep','overthinking','burnout'], ARRAY['tonight'], 1, 2, 'transition-ritual', '/ritual/evening');
