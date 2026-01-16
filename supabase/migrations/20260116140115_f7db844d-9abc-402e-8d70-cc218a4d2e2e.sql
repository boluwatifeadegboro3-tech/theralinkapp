-- =============================================
-- CHAT HISTORY TABLES
-- =============================================

-- Chat conversations table
CREATE TABLE public.chat_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;

-- RLS policies for chat_conversations
CREATE POLICY "Users can manage own conversations"
ON public.chat_conversations
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Chat messages table
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS policies for chat_messages (access through conversation ownership)
CREATE POLICY "Users can manage own conversation messages"
ON public.chat_messages
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.chat_conversations
    WHERE id = chat_messages.conversation_id
    AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.chat_conversations
    WHERE id = chat_messages.conversation_id
    AND user_id = auth.uid()
  )
);

-- =============================================
-- SKILL PRACTICE SYSTEM TABLES
-- =============================================

-- Skill library table
CREATE TABLE public.skill_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  track_id UUID REFERENCES public.tracks(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('breathing', 'cognitive', 'behavioral', 'grounding', 'emotional', 'social')),
  difficulty TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  duration_minutes INTEGER NOT NULL DEFAULT 5,
  instructions TEXT NOT NULL,
  icon TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.skill_library ENABLE ROW LEVEL SECURITY;

-- RLS policies for skill_library (public read, admin manage)
CREATE POLICY "Everyone can view active skills"
ON public.skill_library
FOR SELECT
USING (is_active = true OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage skills"
ON public.skill_library
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Skill practice log table
CREATE TABLE public.skill_practice_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  skill_id UUID NOT NULL REFERENCES public.skill_library(id) ON DELETE CASCADE,
  practiced_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  duration_seconds INTEGER,
  notes TEXT,
  confidence_rating INTEGER CHECK (confidence_rating >= 1 AND confidence_rating <= 5)
);

-- Enable RLS
ALTER TABLE public.skill_practice_log ENABLE ROW LEVEL SECURITY;

-- RLS policies for skill_practice_log
CREATE POLICY "Users can manage own practice logs"
ON public.skill_practice_log
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Skill practice streaks table
CREATE TABLE public.skill_practice_streaks (
  user_id UUID NOT NULL PRIMARY KEY,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_practice_date DATE
);

-- Enable RLS
ALTER TABLE public.skill_practice_streaks ENABLE ROW LEVEL SECURITY;

-- RLS policies for skill_practice_streaks
CREATE POLICY "Users can manage own streaks"
ON public.skill_practice_streaks
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- =============================================
-- OUTCOME TRACKING TABLES
-- =============================================

-- Weekly outcome check-ins table
CREATE TABLE public.weekly_outcome_checkins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  week_of DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, week_of)
);

-- Enable RLS
ALTER TABLE public.weekly_outcome_checkins ENABLE ROW LEVEL SECURITY;

-- RLS policies for weekly_outcome_checkins
CREATE POLICY "Users can manage own outcome checkins"
ON public.weekly_outcome_checkins
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Outcome metrics table
CREATE TABLE public.outcome_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  checkin_id UUID NOT NULL REFERENCES public.weekly_outcome_checkins(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL,
  metric_value INTEGER NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.outcome_metrics ENABLE ROW LEVEL SECURITY;

-- RLS policies for outcome_metrics
CREATE POLICY "Users can manage own outcome metrics"
ON public.outcome_metrics
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.weekly_outcome_checkins
    WHERE id = outcome_metrics.checkin_id
    AND user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.weekly_outcome_checkins
    WHERE id = outcome_metrics.checkin_id
    AND user_id = auth.uid()
  )
);

-- Skill confidence ratings table
CREATE TABLE public.skill_confidence_ratings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  skill_id UUID NOT NULL REFERENCES public.skill_library(id) ON DELETE CASCADE,
  confidence_level INTEGER NOT NULL CHECK (confidence_level >= 1 AND confidence_level <= 5),
  rated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.skill_confidence_ratings ENABLE ROW LEVEL SECURITY;

-- RLS policies for skill_confidence_ratings
CREATE POLICY "Users can manage own confidence ratings"
ON public.skill_confidence_ratings
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_chat_conversations_user ON public.chat_conversations(user_id);
CREATE INDEX idx_chat_conversations_updated ON public.chat_conversations(updated_at DESC);
CREATE INDEX idx_chat_messages_conversation ON public.chat_messages(conversation_id);
CREATE INDEX idx_skill_practice_log_user ON public.skill_practice_log(user_id);
CREATE INDEX idx_skill_practice_log_skill ON public.skill_practice_log(skill_id);
CREATE INDEX idx_skill_practice_log_date ON public.skill_practice_log(practiced_at DESC);
CREATE INDEX idx_weekly_outcome_checkins_user ON public.weekly_outcome_checkins(user_id);
CREATE INDEX idx_weekly_outcome_checkins_week ON public.weekly_outcome_checkins(week_of DESC);
CREATE INDEX idx_outcome_metrics_checkin ON public.outcome_metrics(checkin_id);
CREATE INDEX idx_skill_confidence_ratings_user ON public.skill_confidence_ratings(user_id);

-- =============================================
-- TRIGGERS
-- =============================================

-- Update chat_conversations.updated_at on new message
CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.chat_conversations
  SET updated_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_conversation_on_message
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_conversation_timestamp();

-- =============================================
-- SEED SKILL LIBRARY
-- =============================================

INSERT INTO public.skill_library (name, description, category, difficulty, duration_minutes, instructions, icon) VALUES
-- Breathing Skills
('Box Breathing', 'A calming technique that helps regulate the nervous system through controlled breathing.', 'breathing', 'beginner', 4, '1. Breathe in slowly for 4 seconds\n2. Hold your breath for 4 seconds\n3. Exhale slowly for 4 seconds\n4. Hold empty for 4 seconds\n5. Repeat 4-6 times', 'Wind'),
('4-7-8 Breathing', 'A relaxation technique that promotes sleep and reduces anxiety.', 'breathing', 'beginner', 3, '1. Exhale completely through your mouth\n2. Inhale quietly through your nose for 4 seconds\n3. Hold your breath for 7 seconds\n4. Exhale completely through your mouth for 8 seconds\n5. Repeat 3-4 times', 'Wind'),
('Physiological Sigh', 'The fastest way to calm down - a double inhale followed by a long exhale.', 'breathing', 'beginner', 1, '1. Take a deep breath in through your nose\n2. Take a second quick breath to fully expand your lungs\n3. Slowly exhale through your mouth for as long as comfortable\n4. Repeat 2-3 times as needed', 'Wind'),
('Diaphragmatic Breathing', 'Deep belly breathing that activates the parasympathetic nervous system.', 'breathing', 'beginner', 5, '1. Place one hand on your chest, one on your belly\n2. Breathe in slowly through your nose, feeling your belly rise\n3. Your chest should stay relatively still\n4. Exhale slowly through pursed lips\n5. Practice for 5-10 minutes', 'Wind'),

-- Grounding Skills
('5-4-3-2-1 Grounding', 'A sensory awareness technique that brings you back to the present moment.', 'grounding', 'beginner', 3, '1. Name 5 things you can SEE\n2. Name 4 things you can TOUCH\n3. Name 3 things you can HEAR\n4. Name 2 things you can SMELL\n5. Name 1 thing you can TASTE', 'Eye'),
('Body Scan', 'A mindfulness practice that develops awareness of physical sensations.', 'grounding', 'intermediate', 10, '1. Lie down or sit comfortably\n2. Close your eyes and take a few deep breaths\n3. Starting from your toes, notice any sensations\n4. Slowly move your attention up through each body part\n5. End at the top of your head\n6. Notice any tension and breathe into it', 'User'),
('Progressive Muscle Relaxation', 'Systematically tensing and releasing muscle groups to reduce physical tension.', 'grounding', 'intermediate', 15, '1. Start with your feet - tense for 5 seconds, then release\n2. Move to your calves, then thighs\n3. Continue with stomach, chest, hands, arms\n4. End with shoulders, neck, and face\n5. Notice the contrast between tension and relaxation', 'User'),
('Cold Water Reset', 'Using cold sensation to activate the dive reflex and calm the nervous system.', 'grounding', 'beginner', 2, '1. Fill a bowl with cold water and ice\n2. Take a deep breath\n3. Submerge your face for 15-30 seconds\n4. Or hold ice cubes in your hands\n5. Focus on the cold sensation\n6. Notice how your body responds', 'Droplets'),

-- Cognitive Skills
('Thought Challenging', 'Identify and question unhelpful thoughts using evidence.', 'cognitive', 'intermediate', 10, '1. Write down the automatic thought\n2. Rate how much you believe it (0-100%)\n3. What evidence supports this thought?\n4. What evidence contradicts it?\n5. What would you tell a friend thinking this?\n6. Write a balanced alternative thought\n7. Re-rate belief in original thought', 'Brain'),
('Worry Time', 'Contain worry to a scheduled time rather than all day.', 'cognitive', 'intermediate', 15, '1. Schedule a 15-minute worry time daily\n2. When worries arise outside this time, write them down\n3. Tell yourself "I''ll think about this during worry time"\n4. During worry time, review your list\n5. Problem-solve what you can, accept what you can''t\n6. When time is up, stop and move on', 'Clock'),
('RAIN Technique', 'A mindfulness approach to difficult emotions: Recognize, Allow, Investigate, Nurture.', 'cognitive', 'intermediate', 10, '1. RECOGNIZE: Name what you''re experiencing\n2. ALLOW: Let the feeling be there without fighting\n3. INVESTIGATE: Where do you feel it in your body? What does it need?\n4. NURTURE: Offer yourself compassion and care', 'Cloud'),
('Decatastrophizing', 'Challenge worst-case thinking by examining realistic outcomes.', 'cognitive', 'intermediate', 8, '1. What''s the worst that could happen?\n2. What''s the best that could happen?\n3. What''s most likely to happen?\n4. If the worst happened, how would you cope?\n5. Has something like this happened before? How did you handle it?', 'Brain'),

-- Behavioral Skills
('Opposite Action', 'When emotions urge unhelpful behavior, do the opposite.', 'behavioral', 'intermediate', 5, '1. Identify the emotion and its action urge\n2. Check if acting on the urge is helpful\n3. If not, identify the opposite action\n4. Do the opposite action fully\n5. Examples: Fear urges avoidance → approach. Sadness urges isolation → connect', 'ArrowLeftRight'),
('Behavioral Activation', 'Schedule meaningful activities to combat low mood.', 'behavioral', 'beginner', 10, '1. List activities that used to bring pleasure or accomplishment\n2. Rate each for pleasure (P) and mastery (M) on 1-10 scale\n3. Schedule 1-2 activities for tomorrow\n4. Start small - even 5 minutes counts\n5. Track how you feel before and after', 'Calendar'),
('TIPP Skills', 'Rapid techniques to change body chemistry when emotions are intense.', 'behavioral', 'beginner', 5, '1. TEMPERATURE: Cold water on face, ice on wrists\n2. INTENSE EXERCISE: 10-20 minutes of cardio\n3. PACED BREATHING: Slow exhales longer than inhales\n4. PROGRESSIVE RELAXATION: Tense and release muscles', 'Zap'),

-- Emotional Skills
('Emotion Naming', 'Develop emotional vocabulary by precisely naming what you feel.', 'emotional', 'beginner', 5, '1. Pause and check in with yourself\n2. Notice any physical sensations\n3. Try to name the primary emotion\n4. Be specific: Not just "bad" but "disappointed", "frustrated", "hurt"\n5. Consider secondary emotions underneath\n6. Name without judgment', 'Heart'),
('Self-Compassion Break', 'Three steps to treat yourself with kindness during difficult moments.', 'emotional', 'beginner', 3, '1. MINDFULNESS: "This is a moment of suffering" (acknowledge the pain)\n2. COMMON HUMANITY: "Suffering is part of life" (you''re not alone)\n3. SELF-KINDNESS: Place hand on heart and say "May I be kind to myself"\n4. Ask: What do I need right now?', 'Heart'),
('Urge Surfing', 'Ride out intense urges without acting on them.', 'emotional', 'intermediate', 10, '1. Notice the urge without judgment\n2. Observe it like a wave - it will rise and fall\n3. Rate its intensity on 1-10\n4. Breathe and stay curious\n5. Notice how it changes over time\n6. The urge will pass without you acting on it', 'Waves'),

-- Social Skills
('DEAR MAN', 'Assertive communication for getting what you need while maintaining respect.', 'social', 'intermediate', 10, '1. DESCRIBE the situation objectively\n2. EXPRESS how you feel using "I" statements\n3. ASSERT what you need clearly\n4. REINFORCE why this benefits both parties\n5. Stay MINDFUL of your goal\n6. APPEAR confident\n7. NEGOTIATE if needed', 'MessageSquare'),
('Validation Practice', 'Learn to validate others'' emotions even when you disagree.', 'social', 'intermediate', 5, '1. Listen without interrupting\n2. Reflect back what you heard\n3. Acknowledge their feelings: "That sounds really frustrating"\n4. Look for the kernel of truth in their perspective\n5. Validate doesn''t mean agree - just understand', 'MessageSquare');