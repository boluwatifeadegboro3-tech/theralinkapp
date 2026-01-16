-- Phase 2: Add onboarding_goals to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_goals TEXT[] DEFAULT '{}';

-- Phase 2: Achievements System
CREATE TABLE achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view achievements" ON achievements FOR SELECT USING (true);
CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Seed achievements
INSERT INTO achievements (name, description, icon, category, requirement_type, requirement_value) VALUES
('First Step', 'Complete your first check-in', 'footprints', 'progress', 'checkin_count', 1),
('Week Warrior', 'Check in 7 days in a row', 'flame', 'consistency', 'checkin_streak', 7),
('Monthly Master', 'Check in 30 days in a row', 'trophy', 'consistency', 'checkin_streak', 30),
('Track Starter', 'Complete your first track module', 'book-open', 'progress', 'module_count', 1),
('Track Explorer', 'Complete 10 modules', 'compass', 'progress', 'module_count', 10),
('Track Champion', 'Complete an entire track', 'award', 'progress', 'track_complete', 1),
('Circle Member', 'Join your first peer circle', 'users', 'community', 'circle_join', 1),
('Skill Seeker', 'Practice 5 different skills', 'sparkles', 'exploration', 'skill_count', 5),
('Skill Master', 'Practice skills 20 times', 'star', 'exploration', 'skill_practice', 20),
('Early Bird', 'Check in before 8 AM', 'sunrise', 'exploration', 'morning_checkin', 1),
('Night Owl', 'Check in after 10 PM', 'moon', 'exploration', 'evening_checkin', 1),
('Consistent', 'Check in 3 consecutive days', 'calendar-check', 'consistency', 'checkin_streak', 3);

-- Phase 3: Circle Session Notes
CREATE TABLE circle_session_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  key_takeaways TEXT,
  action_items TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE circle_session_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own session notes" ON circle_session_notes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Phase 4: Push Subscriptions
CREATE TABLE push_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, endpoint)
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own push subscriptions" ON push_subscriptions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);