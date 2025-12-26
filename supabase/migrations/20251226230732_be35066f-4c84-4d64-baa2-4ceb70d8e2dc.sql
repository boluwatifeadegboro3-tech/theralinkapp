-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('user', 'moderator', 'admin');

-- Create status enums
CREATE TYPE public.module_status AS ENUM ('draft', 'published');
CREATE TYPE public.circle_member_status AS ENUM ('active', 'waitlist', 'removed');
CREATE TYPE public.incident_type AS ENUM ('harassment', 'self_harm_language', 'medical_advice', 'boundary_violation', 'spam', 'other');
CREATE TYPE public.feedback_response AS ENUM ('yes', 'somewhat', 'no');

-- Users profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nickname TEXT,
  eligibility_confirmed BOOLEAN DEFAULT FALSE,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  country TEXT,
  timezone TEXT,
  strikes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User roles table (separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);

-- Check-ins table
CREATE TABLE public.check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood_int INTEGER NOT NULL CHECK (mood_int >= 1 AND mood_int <= 10),
  stress_int INTEGER NOT NULL CHECK (stress_int >= 1 AND stress_int <= 10),
  reflection_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tracks table
CREATE TABLE public.tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Modules table
CREATE TABLE public.modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content_text TEXT,
  exercise_text TEXT,
  order_index INTEGER NOT NULL,
  status module_status DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Module completions table
CREATE TABLE public.module_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, module_id)
);

-- Circles table
CREATE TABLE public.circles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  description TEXT,
  timezone TEXT,
  schedule_text TEXT,
  max_size INTEGER DEFAULT 10,
  meeting_link TEXT,
  moderator_user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Circle members table
CREATE TABLE public.circle_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status circle_member_status DEFAULT 'waitlist',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (circle_id, user_id)
);

-- Moderation logs table
CREATE TABLE public.moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  moderator_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  incident_type incident_type NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Risk flags table
CREATE TABLE public.risk_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  checkin_id UUID REFERENCES public.check_ins(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resources table
CREATE TABLE public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country TEXT,
  title TEXT NOT NULL,
  description TEXT,
  phone TEXT,
  url TEXT,
  is_global BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Weekly feedback table
CREATE TABLE public.weekly_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  response feedback_response NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_feedback ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to check for active risk flags
CREATE OR REPLACE FUNCTION public.has_active_risk_flag(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.risk_flags
    WHERE user_id = _user_id AND resolved = FALSE
  )
$$;

-- Handle new user signup - create profile and assign default role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies

-- Profiles: Users can view and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator'));

-- User roles: Users can view own roles, admins can manage all
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Check-ins: Users can manage their own
CREATE POLICY "Users can manage own check-ins" ON public.check_ins
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all check-ins" ON public.check_ins
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Tracks: Everyone can read published, admins can manage
CREATE POLICY "Everyone can view tracks" ON public.tracks
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage tracks" ON public.tracks
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Modules: Everyone can read published, admins can manage
CREATE POLICY "Everyone can view published modules" ON public.modules
  FOR SELECT USING (status = 'published' OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage modules" ON public.modules
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Module completions: Users can manage their own
CREATE POLICY "Users can manage own completions" ON public.module_completions
  FOR ALL USING (auth.uid() = user_id);

-- Circles: Everyone can view, admins/moderators can manage
CREATE POLICY "Everyone can view circles" ON public.circles
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage circles" ON public.circles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can update assigned circles" ON public.circles
  FOR UPDATE USING (moderator_user_id = auth.uid());

-- Circle members: Users can view their own, manage join/leave
CREATE POLICY "Users can view circle members" ON public.circle_members
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can join circles" ON public.circle_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave circles" ON public.circle_members
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage circle members" ON public.circle_members
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can manage circle members" ON public.circle_members
  FOR ALL USING (public.has_role(auth.uid(), 'moderator'));

-- Moderation logs: Moderators and admins can view/create
CREATE POLICY "Moderators can create logs" ON public.moderation_logs
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view logs" ON public.moderation_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator') OR public.has_role(auth.uid(), 'admin'));

-- Risk flags: Users can view own, admins can manage all
CREATE POLICY "Users can view own risk flags" ON public.risk_flags
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage risk flags" ON public.risk_flags
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Moderators can view risk flags" ON public.risk_flags
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator'));

-- Resources: Everyone can view
CREATE POLICY "Everyone can view resources" ON public.resources
  FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage resources" ON public.resources
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Weekly feedback: Users can manage their own
CREATE POLICY "Users can manage own feedback" ON public.weekly_feedback
  FOR ALL USING (auth.uid() = user_id);