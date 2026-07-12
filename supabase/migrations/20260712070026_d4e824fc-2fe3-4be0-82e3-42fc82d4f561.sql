
-- Harden analytics_events against arbitrary payload injection
ALTER TABLE public.analytics_events
  ADD CONSTRAINT analytics_events_event_name_len CHECK (event_name IS NOT NULL AND char_length(event_name) BETWEEN 1 AND 100),
  ADD CONSTRAINT analytics_events_page_path_len CHECK (page_path IS NULL OR char_length(page_path) <= 500),
  ADD CONSTRAINT analytics_events_event_data_size CHECK (event_data IS NULL OR pg_column_size(event_data) <= 8192);

-- Harden public_session_requests inputs
ALTER TABLE public.public_session_requests
  ADD CONSTRAINT psr_requester_name_len CHECK (requester_name IS NOT NULL AND char_length(requester_name) BETWEEN 1 AND 100),
  ADD CONSTRAINT psr_requester_email_len CHECK (requester_email IS NOT NULL AND char_length(requester_email) BETWEEN 3 AND 255),
  ADD CONSTRAINT psr_context_len CHECK (context IS NULL OR char_length(context) <= 2000),
  ADD CONSTRAINT psr_preferred_times_len CHECK (preferred_times IS NULL OR char_length(preferred_times) <= 500),
  ADD CONSTRAINT psr_decline_reason_len CHECK (decline_reason IS NULL OR char_length(decline_reason) <= 500);
