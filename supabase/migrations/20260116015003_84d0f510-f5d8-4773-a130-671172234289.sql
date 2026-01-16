-- Create table for track-specific tools
CREATE TABLE public.track_tools (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  track_id uuid NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  tool_type text NOT NULL,
  name text NOT NULL,
  description text,
  icon text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Create table for user tool entries (general storage for tool-specific data)
CREATE TABLE public.user_tool_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  tool_type text NOT NULL,
  entry_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create table for exposure ladder items (Anxiety track)
CREATE TABLE public.exposure_ladder_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  fear_description text NOT NULL,
  intensity_level integer NOT NULL CHECK (intensity_level >= 1 AND intensity_level <= 10),
  order_index integer NOT NULL DEFAULT 0,
  attempts integer NOT NULL DEFAULT 0,
  successful_attempts integer NOT NULL DEFAULT 0,
  last_attempt_at timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create table for thought challenges (CBT - Anxiety track)
CREATE TABLE public.thought_challenges (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  situation text NOT NULL,
  automatic_thought text NOT NULL,
  emotion text NOT NULL,
  emotion_intensity integer CHECK (emotion_intensity >= 1 AND emotion_intensity <= 10),
  evidence_for text,
  evidence_against text,
  balanced_thought text,
  new_emotion_intensity integer CHECK (new_emotion_intensity >= 1 AND new_emotion_intensity <= 10),
  created_at timestamp with time zone DEFAULT now()
);

-- Create table for burnout diagnostic results
CREATE TABLE public.burnout_assessments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  overload_score integer NOT NULL CHECK (overload_score >= 0 AND overload_score <= 100),
  under_recovery_score integer NOT NULL CHECK (under_recovery_score >= 0 AND under_recovery_score <= 100),
  meaning_erosion_score integer NOT NULL CHECK (meaning_erosion_score >= 0 AND meaning_erosion_score <= 100),
  total_score integer NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
  primary_type text,
  recommendations jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Create table for energy audit entries
CREATE TABLE public.energy_audit_entries (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  cognitive_load integer CHECK (cognitive_load >= 1 AND cognitive_load <= 10),
  decision_count integer,
  energy_drains jsonb DEFAULT '[]'::jsonb,
  energy_gains jsonb DEFAULT '[]'::jsonb,
  recovery_activities jsonb DEFAULT '[]'::jsonb,
  notes text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.track_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tool_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exposure_ladder_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thought_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.burnout_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_audit_entries ENABLE ROW LEVEL SECURITY;

-- RLS policies for track_tools (everyone can view, admins can manage)
CREATE POLICY "Everyone can view track tools"
ON public.track_tools FOR SELECT
USING (true);

CREATE POLICY "Admins can manage track tools"
ON public.track_tools FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for user_tool_entries
CREATE POLICY "Users can manage own tool entries"
ON public.user_tool_entries FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for exposure_ladder_items
CREATE POLICY "Users can manage own exposure ladder"
ON public.exposure_ladder_items FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for thought_challenges
CREATE POLICY "Users can manage own thought challenges"
ON public.thought_challenges FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for burnout_assessments
CREATE POLICY "Users can manage own burnout assessments"
ON public.burnout_assessments FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS policies for energy_audit_entries
CREATE POLICY "Users can manage own energy audit"
ON public.energy_audit_entries FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Trigger for updating updated_at on user_tool_entries
CREATE TRIGGER update_user_tool_entries_updated_at
  BEFORE UPDATE ON public.user_tool_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();