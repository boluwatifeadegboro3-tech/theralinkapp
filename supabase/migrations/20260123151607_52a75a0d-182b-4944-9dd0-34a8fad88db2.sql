-- Create therapist-client messages table for in-app chat
CREATE TABLE public.therapist_client_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id UUID NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for fast queries
CREATE INDEX idx_tc_messages_relationship ON public.therapist_client_messages(therapist_client_id);
CREATE INDEX idx_tc_messages_created ON public.therapist_client_messages(created_at DESC);
CREATE INDEX idx_tc_messages_sender ON public.therapist_client_messages(sender_id);

-- Enable RLS
ALTER TABLE public.therapist_client_messages ENABLE ROW LEVEL SECURITY;

-- RLS policies for messages
CREATE POLICY "Therapists can view messages for their clients"
ON public.therapist_client_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.therapist_user_id = auth.uid()
  )
);

CREATE POLICY "Clients can view messages with their therapist"
ON public.therapist_client_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.client_user_id = auth.uid()
  )
);

CREATE POLICY "Therapists can send messages to their clients"
ON public.therapist_client_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.therapist_user_id = auth.uid()
    AND tc.status = 'active'
  )
  AND sender_id = auth.uid()
);

CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.client_user_id = auth.uid()
    AND tc.status = 'active'
  )
  AND sender_id = auth.uid()
);

CREATE POLICY "Recipients can mark messages as read"
ON public.therapist_client_messages
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
  )
  AND sender_id != auth.uid()
);

-- Create therapist-client video sessions table
CREATE TABLE public.therapist_client_video_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id UUID NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  room_name TEXT NOT NULL UNIQUE,
  scheduled_for TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
  notes TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for video sessions
CREATE INDEX idx_tc_video_relationship ON public.therapist_client_video_sessions(therapist_client_id);
CREATE INDEX idx_tc_video_scheduled ON public.therapist_client_video_sessions(scheduled_for);
CREATE INDEX idx_tc_video_status ON public.therapist_client_video_sessions(status);

-- Enable RLS
ALTER TABLE public.therapist_client_video_sessions ENABLE ROW LEVEL SECURITY;

-- RLS policies for video sessions
CREATE POLICY "Therapists can view video sessions with their clients"
ON public.therapist_client_video_sessions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.therapist_user_id = auth.uid()
  )
);

CREATE POLICY "Clients can view video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.client_user_id = auth.uid()
  )
);

CREATE POLICY "Therapists can create video sessions for their clients"
ON public.therapist_client_video_sessions
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.therapist_user_id = auth.uid()
    AND tc.status = 'active'
  )
  AND created_by = auth.uid()
);

CREATE POLICY "Therapists can update video sessions for their clients"
ON public.therapist_client_video_sessions
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.therapist_user_id = auth.uid()
  )
);

CREATE POLICY "Clients can update video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_id
    AND tc.client_user_id = auth.uid()
  )
);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.therapist_client_messages;

-- Function to generate unique room name for video sessions
CREATE OR REPLACE FUNCTION public.generate_video_room_name()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RETURN 'theralink-tc-' || encode(gen_random_bytes(12), 'hex');
END;
$$;