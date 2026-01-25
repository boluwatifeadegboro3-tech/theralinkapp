-- Create analytics_events table for conversion tracking
CREATE TABLE public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  anonymous_id text,
  event_name text NOT NULL,
  event_data jsonb DEFAULT '{}'::jsonb,
  page_path text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Users can insert their own events (authenticated or anonymous via service role)
CREATE POLICY "Anyone can insert analytics events"
ON public.analytics_events
FOR INSERT
WITH CHECK (true);

-- Users can view their own events
CREATE POLICY "Users can view own events"
ON public.analytics_events
FOR SELECT
USING (auth.uid() = user_id);

-- Admins can view all events
CREATE POLICY "Admins can view all events"
ON public.analytics_events
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create index for common queries
CREATE INDEX idx_analytics_events_name ON public.analytics_events(event_name);
CREATE INDEX idx_analytics_events_created ON public.analytics_events(created_at DESC);
CREATE INDEX idx_analytics_events_anonymous ON public.analytics_events(anonymous_id) WHERE anonymous_id IS NOT NULL;