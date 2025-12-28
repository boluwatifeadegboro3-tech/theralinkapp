-- Add new fields to tracks table
ALTER TABLE public.tracks ADD COLUMN IF NOT EXISTS track_outcome_statement TEXT;

-- Add new fields to modules table
ALTER TABLE public.modules ADD COLUMN IF NOT EXISTS minimum_viable_action TEXT;
ALTER TABLE public.modules ADD COLUMN IF NOT EXISTS low_energy_option TEXT;
ALTER TABLE public.modules ADD COLUMN IF NOT EXISTS time_anchor TEXT DEFAULT 'anytime';
ALTER TABLE public.modules ADD COLUMN IF NOT EXISTS supports_silent_mode BOOLEAN DEFAULT false;

-- Create module_feedback table for "Did this help today?" responses
CREATE TABLE IF NOT EXISTS public.module_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  response TEXT NOT NULL CHECK (response IN ('yes', 'somewhat', 'no')),
  capacity_level TEXT CHECK (capacity_level IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create user_track_progress table for active track and pacing state
CREATE TABLE IF NOT EXISTS public.user_track_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  track_id UUID NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT false,
  low_capacity_count INTEGER DEFAULT 0,
  skip_count INTEGER DEFAULT 0,
  negative_feedback_count INTEGER DEFAULT 0,
  pacing_mode TEXT DEFAULT 'normal' CHECK (pacing_mode IN ('normal', 'slow', 'stabilize')),
  last_active_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, track_id)
);

-- Create user_helpful_actions table for past success recall
CREATE TABLE IF NOT EXISTS public.user_helpful_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  action_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create weekly_integration table for weekly "What helped?" prompts
CREATE TABLE IF NOT EXISTS public.weekly_integration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('track_action', 'peer_circle', 'outside_app')),
  note TEXT,
  week_of DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.module_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_track_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_helpful_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_integration ENABLE ROW LEVEL SECURITY;

-- RLS policies for module_feedback
CREATE POLICY "Users can manage own module feedback" 
ON public.module_feedback 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for user_track_progress
CREATE POLICY "Users can manage own track progress" 
ON public.user_track_progress 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for user_helpful_actions
CREATE POLICY "Users can manage own helpful actions" 
ON public.user_helpful_actions 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for weekly_integration
CREATE POLICY "Users can manage own weekly integration" 
ON public.weekly_integration 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);