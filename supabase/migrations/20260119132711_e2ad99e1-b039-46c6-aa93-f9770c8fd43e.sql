-- Create moderator_track_assignments table for assigning tracks to moderators
CREATE TABLE public.moderator_track_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  moderator_user_id UUID NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(track_id, moderator_user_id)
);

-- Enable Row Level Security
ALTER TABLE public.moderator_track_assignments ENABLE ROW LEVEL SECURITY;

-- Only admins can manage track assignments
CREATE POLICY "Admins can manage track assignments"
ON public.moderator_track_assignments
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Moderators can view their own assignments
CREATE POLICY "Moderators can view own assignments"
ON public.moderator_track_assignments
FOR SELECT
USING (auth.uid() = moderator_user_id);