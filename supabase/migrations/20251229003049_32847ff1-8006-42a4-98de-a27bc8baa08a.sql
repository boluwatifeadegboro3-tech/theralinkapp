-- Add new columns to circles table for multi-circle scheduling
ALTER TABLE circles ADD COLUMN IF NOT EXISTS circle_label TEXT DEFAULT 'A';
ALTER TABLE circles ADD COLUMN IF NOT EXISTS day_of_week INTEGER; -- 0=Sunday, 6=Saturday
ALTER TABLE circles ADD COLUMN IF NOT EXISTS start_time TIME;

-- Create circle_waitlist_invites table for 24-hour invite windows
CREATE TABLE IF NOT EXISTS public.circle_waitlist_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL,
  user_id UUID NOT NULL,
  invited_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '24 hours'),
  status TEXT DEFAULT 'pending', -- pending, accepted, declined, expired
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.circle_waitlist_invites ENABLE ROW LEVEL SECURITY;

-- RLS policies for waitlist invites
CREATE POLICY "Users can view own waitlist invites"
ON public.circle_waitlist_invites
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own waitlist invites"
ON public.circle_waitlist_invites
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "System can insert waitlist invites"
ON public.circle_waitlist_invites
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can manage all waitlist invites"
ON public.circle_waitlist_invites
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can manage waitlist invites"
ON public.circle_waitlist_invites
FOR ALL
USING (has_role(auth.uid(), 'moderator'::app_role));