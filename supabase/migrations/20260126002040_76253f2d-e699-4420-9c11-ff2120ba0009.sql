
-- Drop existing policies on therapist_client_messages
DROP POLICY IF EXISTS "Clients can view messages with their therapist" ON public.therapist_client_messages;
DROP POLICY IF EXISTS "Therapists can view messages for their clients" ON public.therapist_client_messages;
DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
DROP POLICY IF EXISTS "Therapists can send messages to their clients" ON public.therapist_client_messages;
DROP POLICY IF EXISTS "Recipients can mark messages as read" ON public.therapist_client_messages;

-- Recreate SELECT policies with active status requirement
CREATE POLICY "Clients can view messages with their therapist"
ON public.therapist_client_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.client_user_id = auth.uid()
    AND tc.status = 'active'
  )
);

CREATE POLICY "Therapists can view messages for their clients"
ON public.therapist_client_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.therapist_user_id = auth.uid()
    AND tc.status = 'active'
  )
);

-- Recreate INSERT policies (already had active status check)
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.client_user_id = auth.uid()
    AND tc.status = 'active'
  )
  AND sender_id = auth.uid()
);

CREATE POLICY "Therapists can send messages to their clients"
ON public.therapist_client_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.therapist_user_id = auth.uid()
    AND tc.status = 'active'
  )
  AND sender_id = auth.uid()
);

-- Recreate UPDATE policy with active status requirement
CREATE POLICY "Recipients can mark messages as read"
ON public.therapist_client_messages
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.status = 'active'
    AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
  )
  AND sender_id <> auth.uid()
);
