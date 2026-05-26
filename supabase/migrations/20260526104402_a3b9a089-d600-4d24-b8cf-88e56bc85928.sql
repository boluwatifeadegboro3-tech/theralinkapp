
-- Enable RLS on realtime.messages and restrict channel subscriptions by topic
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can subscribe to own topics" ON realtime.messages;

CREATE POLICY "Authenticated users can subscribe to own topics"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  -- User-scoped topics that include the user id in the topic name
  realtime.topic() LIKE '%' || auth.uid()::text || '%'
  OR
  -- therapist-client chat topics: chat-<therapist_client_id>
  (
    realtime.topic() LIKE 'chat-%'
    AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id::text = substring(realtime.topic() from 6)
        AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
    )
  )
);
