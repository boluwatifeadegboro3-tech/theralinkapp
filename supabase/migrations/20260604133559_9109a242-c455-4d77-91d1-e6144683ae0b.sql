-- Tighten realtime topic policy to anchored match and add INSERT policy for known_devices

-- 1) Replace overly broad realtime substring match with anchored ":<uid>" suffix match
DROP POLICY IF EXISTS "Authenticated users can subscribe to own topics" ON realtime.messages;

CREATE POLICY "Authenticated users can subscribe to own topics"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  -- User-scoped channels follow the pattern "<name>:<auth.uid()>"; require the uid
  -- to appear as a discrete suffix segment rather than anywhere in the string.
  (realtime.topic() ~~ ('%:' || (auth.uid())::text))
  OR (
    realtime.topic() ~~ 'chat-%'
    AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id::text = substring(realtime.topic() FROM 6)
        AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
    )
  )
);

-- 2) Add explicit INSERT policy on known_devices scoped to the owning user.
-- Service-role inserts already bypass RLS; this allows safe client-side device
-- registration without privilege escalation.
CREATE POLICY "Users can insert own devices"
ON public.known_devices
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);