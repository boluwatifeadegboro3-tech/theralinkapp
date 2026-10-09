-- A client visiting a therapist's public profile who isn't accepting new
-- clients right now has no way to be told when that changes (Circles already
-- has this for group sessions via circle_waitlist_invites; 1:1 therapist
-- connections had no equivalent). This adds a lightweight waitlist: a client
-- joins it from the profile page, and a trigger on profiles notifies everyone
-- waiting the moment that therapist flips accepting_clients back on.
CREATE TABLE public.therapist_waitlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'notified', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notified_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX therapist_waitlist_unique_waiting
  ON public.therapist_waitlist(therapist_user_id, client_user_id)
  WHERE status = 'waiting';
CREATE INDEX idx_therapist_waitlist_therapist ON public.therapist_waitlist(therapist_user_id);
CREATE INDEX idx_therapist_waitlist_client ON public.therapist_waitlist(client_user_id);

ALTER TABLE public.therapist_waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own waitlist entries"
ON public.therapist_waitlist FOR SELECT
USING (client_user_id = auth.uid());

CREATE POLICY "Clients can join a waitlist"
ON public.therapist_waitlist FOR INSERT
WITH CHECK (client_user_id = auth.uid());

CREATE POLICY "Clients can leave a waitlist"
ON public.therapist_waitlist FOR DELETE
USING (client_user_id = auth.uid());

CREATE POLICY "Therapists can view their own waitlist"
ON public.therapist_waitlist FOR SELECT
USING (therapist_user_id = auth.uid());

CREATE POLICY "Admins can view all waitlist entries"
ON public.therapist_waitlist FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Fires only when a therapist's accepting-clients toggle actually flips on,
-- not on every unrelated profile update.
CREATE OR REPLACE FUNCTION public.notify_waitlist_on_accepting_clients()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
BEGIN
  FOR v_row IN
    SELECT id, client_user_id FROM public.therapist_waitlist
    WHERE therapist_user_id = NEW.id AND status = 'waiting'
  LOOP
    PERFORM public._create_notification(
      v_row.client_user_id,
      'therapist_accepting_clients',
      'A therapist you were waiting for is accepting new clients',
      'They''ve reopened to new clients — now''s a good time to send a connection request.',
      '/therapist/' || NEW.id,
      jsonb_build_object('therapist_id', NEW.id)
    );
    UPDATE public.therapist_waitlist
    SET status = 'notified', notified_at = now()
    WHERE id = v_row.id;
  END LOOP;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_waitlist_on_accepting_clients
AFTER UPDATE ON public.profiles
FOR EACH ROW
WHEN (
  COALESCE(OLD.public_accepting_clients, true) IS DISTINCT FROM COALESCE(NEW.public_accepting_clients, true)
  AND COALESCE(NEW.public_accepting_clients, true) = true
)
EXECUTE FUNCTION public.notify_waitlist_on_accepting_clients();
