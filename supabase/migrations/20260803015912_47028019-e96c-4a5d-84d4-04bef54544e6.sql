ALTER TABLE public.therapist_client_messages
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'message';

ALTER TABLE public.therapist_client_messages
  DROP CONSTRAINT IF EXISTS therapist_client_messages_kind_check;

ALTER TABLE public.therapist_client_messages
  ADD CONSTRAINT therapist_client_messages_kind_check CHECK (kind IN ('message','nudge'));