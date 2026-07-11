ALTER TABLE public.therapist_client_video_sessions
ADD COLUMN IF NOT EXISTS join_url text,
ADD COLUMN IF NOT EXISTS calendar_event_id text;