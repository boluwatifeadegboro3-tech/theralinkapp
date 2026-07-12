ALTER PUBLICATION supabase_realtime ADD TABLE public.client_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.public_session_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.client_invitations;
ALTER TABLE public.client_requests REPLICA IDENTITY FULL;
ALTER TABLE public.public_session_requests REPLICA IDENTITY FULL;
ALTER TABLE public.client_invitations REPLICA IDENTITY FULL;
ALTER TABLE public.session_requests REPLICA IDENTITY FULL;
ALTER TABLE public.therapist_clients REPLICA IDENTITY FULL;