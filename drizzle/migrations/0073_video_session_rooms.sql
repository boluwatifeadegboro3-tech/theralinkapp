CREATE TABLE public.video_session_rooms (
  video_session_id uuid PRIMARY KEY REFERENCES public.therapist_client_video_sessions(id) ON DELETE CASCADE,
  provider text NOT NULL,
  meeting_id text NOT NULL,
  room_url text NOT NULL,
  host_room_url text NOT NULL,
  ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.video_session_rooms TO service_role;

ALTER TABLE public.video_session_rooms ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.video_session_rooms IS
  'Provider call rooms per session. No direct client access: the video-room function returns the host link to the therapist and the guest link to the client.';