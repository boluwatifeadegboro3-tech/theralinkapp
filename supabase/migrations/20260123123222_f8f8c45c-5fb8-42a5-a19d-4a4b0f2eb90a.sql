-- Create circle moderator assignments table
CREATE TABLE public.circle_moderator_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rate_per_session DECIMAL(10,2) NOT NULL DEFAULT 25.00,
  currency TEXT NOT NULL DEFAULT 'GBP',
  assigned_at TIMESTAMPTZ DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(circle_id, therapist_user_id)
);

-- Create moderator sessions table for logging completed sessions
CREATE TABLE public.moderator_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES circle_moderator_assignments(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  duration_minutes INTEGER,
  attendee_count INTEGER,
  rate_applied DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES profiles(id)
);

-- Create moderator payouts table
CREATE TABLE public.moderator_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_sessions INTEGER NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'GBP',
  status TEXT NOT NULL DEFAULT 'pending',
  stripe_transfer_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- Enable RLS on all tables
ALTER TABLE public.circle_moderator_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderator_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderator_payouts ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is an assigned circle moderator
CREATE OR REPLACE FUNCTION public.is_assigned_circle_moderator(p_circle_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM circle_moderator_assignments
    WHERE circle_id = p_circle_id
    AND therapist_user_id = p_user_id
    AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- RLS Policies for circle_moderator_assignments
CREATE POLICY "Admins can manage all assignments"
ON public.circle_moderator_assignments FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Therapists can view own assignments"
ON public.circle_moderator_assignments FOR SELECT
USING (auth.uid() = therapist_user_id);

-- RLS Policies for moderator_sessions
CREATE POLICY "Admins can manage all sessions"
ON public.moderator_sessions FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Therapists can view own sessions"
ON public.moderator_sessions FOR SELECT
USING (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists can insert own sessions"
ON public.moderator_sessions FOR INSERT
WITH CHECK (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists can update own pending sessions"
ON public.moderator_sessions FOR UPDATE
USING (auth.uid() = therapist_user_id AND status = 'pending');

-- RLS Policies for moderator_payouts
CREATE POLICY "Admins can manage all payouts"
ON public.moderator_payouts FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Therapists can view own payouts"
ON public.moderator_payouts FOR SELECT
USING (auth.uid() = therapist_user_id);

-- Update circles policy to allow assigned therapists to view their circles
CREATE POLICY "Assigned therapists can view their circles"
ON public.circles FOR SELECT
USING (is_assigned_circle_moderator(id, auth.uid()));

-- Allow assigned therapists to view circle members
CREATE POLICY "Assigned therapists can view circle members"
ON public.circle_members FOR SELECT
USING (is_assigned_circle_moderator(circle_id, auth.uid()));

-- Allow assigned therapists to create moderation logs
CREATE POLICY "Assigned therapists can create moderation logs"
ON public.moderation_logs FOR INSERT
WITH CHECK (is_assigned_circle_moderator(circle_id, auth.uid()));

-- Allow assigned therapists to view moderation logs for their circles
CREATE POLICY "Assigned therapists can view their circle logs"
ON public.moderation_logs FOR SELECT
USING (is_assigned_circle_moderator(circle_id, auth.uid()));

-- Function to get therapist earnings summary
CREATE OR REPLACE FUNCTION public.get_therapist_earnings(p_therapist_id UUID)
RETURNS TABLE (
  pending_sessions BIGINT,
  pending_amount DECIMAL,
  approved_sessions BIGINT,
  approved_amount DECIMAL,
  paid_sessions BIGINT,
  paid_amount DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0)::BIGINT as pending_sessions,
    COALESCE(SUM(CASE WHEN status = 'pending' THEN rate_applied ELSE 0 END), 0) as pending_amount,
    COALESCE(SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END), 0)::BIGINT as approved_sessions,
    COALESCE(SUM(CASE WHEN status = 'approved' THEN rate_applied ELSE 0 END), 0) as approved_amount,
    COALESCE(SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END), 0)::BIGINT as paid_sessions,
    COALESCE(SUM(CASE WHEN status = 'paid' THEN rate_applied ELSE 0 END), 0) as paid_amount
  FROM moderator_sessions
  WHERE therapist_user_id = p_therapist_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;