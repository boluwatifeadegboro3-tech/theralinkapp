-- Create therapist_availability_slots table
CREATE TABLE public.therapist_availability_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.therapist_availability_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists can manage own availability"
  ON public.therapist_availability_slots FOR ALL
  USING (auth.uid() = therapist_id)
  WITH CHECK (auth.uid() = therapist_id);

CREATE POLICY "Connected clients can view therapist availability"
  ON public.therapist_availability_slots FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = therapist_availability_slots.therapist_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );

-- Create session_requests table
CREATE TABLE public.session_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id uuid NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL,
  proposed_time timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined', 'rescheduled')),
  client_note text,
  therapist_note text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.session_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can create session requests"
  ON public.session_requests FOR INSERT
  WITH CHECK (
    auth.uid() = requested_by AND
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );

CREATE POLICY "Clients can view own session requests"
  ON public.session_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_id
        AND tc.client_user_id = auth.uid()
    )
  );

CREATE POLICY "Therapists can view client session requests"
  ON public.session_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_id
        AND tc.therapist_user_id = auth.uid()
    )
  );

CREATE POLICY "Therapists can update session requests"
  ON public.session_requests FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_id
        AND tc.therapist_user_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION public.update_session_requests_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER session_requests_updated_at
  BEFORE UPDATE ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_session_requests_updated_at();

CREATE OR REPLACE FUNCTION public.notify_therapist_of_session_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_therapist_id uuid;
BEGIN
  SELECT therapist_user_id INTO v_therapist_id
  FROM therapist_clients
  WHERE id = NEW.therapist_client_id;

  IF v_therapist_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_therapist_id, 'session_request', NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_session_request_created
  AFTER INSERT ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_session_request();

CREATE OR REPLACE FUNCTION public.notify_client_of_session_response()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_client_id uuid;
BEGIN
  IF OLD.status = 'pending' AND NEW.status IN ('confirmed', 'declined') THEN
    SELECT client_user_id INTO v_client_id
    FROM therapist_clients
    WHERE id = NEW.therapist_client_id;

    IF v_client_id IS NOT NULL THEN
      INSERT INTO message_notifications (user_id, message_type, reference_id)
      VALUES (v_client_id, 'session_response', NEW.id);
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_session_request_updated
  AFTER UPDATE ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_client_of_session_response();