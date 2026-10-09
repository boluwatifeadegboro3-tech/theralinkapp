-- In-app support ticketing. Previously the only paths were the AI "Thera"
-- chatbot and a bare mailto: link on Contact.tsx — no ticket form, no
-- status tracking, no reply thread, no admin queue. user_feedback already
-- covers one-shot product feedback with no reply; this is a distinct,
-- genuine two-way support thread with status.
CREATE TABLE public.support_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other' CHECK (category IN ('bug', 'billing', 'account', 'therapist', 'other')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_support_tickets_user ON public.support_tickets(user_id);
CREATE INDEX idx_support_tickets_status ON public.support_tickets(status);

CREATE TABLE public.support_ticket_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('user', 'admin')),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_support_ticket_messages_ticket ON public.support_ticket_messages(ticket_id);

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_ticket_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tickets"
ON public.support_tickets FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can open tickets"
ON public.support_tickets FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all tickets"
ON public.support_tickets FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage tickets"
ON public.support_tickets FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own ticket messages"
ON public.support_ticket_messages FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.support_tickets st
  WHERE st.id = ticket_id AND st.user_id = auth.uid()
));

CREATE POLICY "Users can reply to own tickets"
ON public.support_ticket_messages FOR INSERT
WITH CHECK (
  sender_id = auth.uid()
  AND sender_role = 'user'
  AND EXISTS (
    SELECT 1 FROM public.support_tickets st
    WHERE st.id = ticket_id AND st.user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all ticket messages"
ON public.support_ticket_messages FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can reply to tickets"
ON public.support_ticket_messages FOR INSERT
WITH CHECK (
  sender_id = auth.uid()
  AND sender_role = 'admin'
  AND has_role(auth.uid(), 'admin'::app_role)
);

-- Keeps the ticket's updated_at (used for sort order) current, and
-- notifies whichever side didn't just write the message.
CREATE OR REPLACE FUNCTION public.handle_support_ticket_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ticket_user_id uuid;
  v_admin_id uuid;
BEGIN
  UPDATE public.support_tickets
  SET updated_at = now()
  WHERE id = NEW.ticket_id
  RETURNING user_id INTO v_ticket_user_id;

  IF NEW.sender_role = 'user' THEN
    FOR v_admin_id IN SELECT user_id FROM public.user_roles WHERE role = 'admin'
    LOOP
      PERFORM public._create_notification(
        v_admin_id,
        'support_ticket_message',
        'New support ticket message',
        left(NEW.body, 200),
        '/admin?tab=supportTickets&ticket=' || NEW.ticket_id,
        jsonb_build_object('ticket_id', NEW.ticket_id)
      );
    END LOOP;
  ELSE
    PERFORM public._create_notification(
      v_ticket_user_id,
      'support_ticket_message',
      'Support replied to your ticket',
      left(NEW.body, 200),
      '/support/tickets?ticket=' || NEW.ticket_id,
      jsonb_build_object('ticket_id', NEW.ticket_id)
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_handle_support_ticket_message
AFTER INSERT ON public.support_ticket_messages
FOR EACH ROW
EXECUTE FUNCTION public.handle_support_ticket_message();
