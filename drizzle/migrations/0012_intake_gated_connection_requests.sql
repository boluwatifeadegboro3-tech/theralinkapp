CREATE TABLE IF NOT EXISTS public.client_intake_forms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_client_id UUID REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  client_request_id UUID REFERENCES public.client_requests(id) ON DELETE CASCADE,
  client_user_id UUID NOT NULL,
  therapist_user_id UUID NOT NULL,
  presenting_concerns TEXT,
  relevant_history TEXT,
  current_medications TEXT,
  safety_considerations TEXT,
  goals_for_therapy TEXT,
  consent_to_treat BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT client_intake_forms_link_check CHECK (therapist_client_id IS NOT NULL OR client_request_id IS NOT NULL)
);
GRANT SELECT, INSERT, UPDATE ON public.client_intake_forms TO authenticated;
GRANT ALL ON public.client_intake_forms TO service_role;
CREATE INDEX IF NOT EXISTS idx_client_intake_forms_client ON public.client_intake_forms(client_user_id);
CREATE INDEX IF NOT EXISTS idx_client_intake_forms_therapist ON public.client_intake_forms(therapist_user_id);
CREATE UNIQUE INDEX IF NOT EXISTS client_intake_forms_unique_tc ON public.client_intake_forms(therapist_client_id) WHERE therapist_client_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS client_intake_forms_unique_cr ON public.client_intake_forms(client_request_id) WHERE client_request_id IS NOT NULL;
ALTER TABLE public.client_intake_forms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own intake form" ON public.client_intake_forms FOR SELECT TO authenticated USING (client_user_id = auth.uid());
CREATE POLICY "Therapists can view their clients' intake forms" ON public.client_intake_forms FOR SELECT TO authenticated USING (therapist_user_id = auth.uid());
CREATE POLICY "Admins can view all intake forms" ON public.client_intake_forms FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Clients can submit their intake form" ON public.client_intake_forms FOR INSERT TO authenticated
WITH CHECK (client_user_id = auth.uid() AND (
  (client_request_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.client_requests cr WHERE cr.id = client_request_id AND cr.client_user_id = auth.uid() AND cr.therapist_user_id = client_intake_forms.therapist_user_id))
  OR (therapist_client_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.id = therapist_client_id AND tc.client_user_id = auth.uid() AND tc.therapist_user_id = client_intake_forms.therapist_user_id))));
CREATE POLICY "Clients can update their intake form" ON public.client_intake_forms FOR UPDATE TO authenticated
USING (client_user_id = auth.uid())
WITH CHECK (client_user_id = auth.uid() AND (
  (client_request_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.client_requests cr WHERE cr.id = client_request_id AND cr.client_user_id = auth.uid() AND cr.therapist_user_id = client_intake_forms.therapist_user_id))
  OR (therapist_client_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.id = therapist_client_id AND tc.client_user_id = auth.uid() AND tc.therapist_user_id = client_intake_forms.therapist_user_id))));

-- Requests are only created via submit_client_request_with_intake.
DROP POLICY IF EXISTS "Clients can create their own requests" ON public.client_requests;

CREATE OR REPLACE FUNCTION public.submit_client_request_with_intake(
  _therapist_user_id uuid, _message text, _presenting_concerns text, _relevant_history text,
  _current_medications text, _safety_considerations text, _goals_for_therapy text, _consent_to_treat boolean)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _request_id uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  IF _therapist_user_id IS NULL THEN RAISE EXCEPTION 'therapist_required'; END IF;
  IF _consent_to_treat IS NOT TRUE THEN RAISE EXCEPTION 'consent_required'; END IF;
  IF length(trim(coalesce(_presenting_concerns, ''))) = 0 THEN RAISE EXCEPTION 'intake_required'; END IF;
  IF EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = _uid AND tc.therapist_user_id = _therapist_user_id AND tc.status = 'active') THEN RAISE EXCEPTION 'already_connected'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = _therapist_user_id AND pr.discoverable = true AND pr.discoverable_status = 'approved') THEN RAISE EXCEPTION 'therapist_not_available'; END IF;
  IF EXISTS (SELECT 1 FROM public.client_requests cr WHERE cr.client_user_id = _uid AND cr.therapist_user_id = _therapist_user_id AND cr.status = 'pending') THEN RAISE EXCEPTION 'already_pending'; END IF;
  INSERT INTO public.client_requests (client_user_id, therapist_user_id, message, status)
  VALUES (_uid, _therapist_user_id, NULLIF(trim(_message), ''), 'pending') RETURNING id INTO _request_id;
  INSERT INTO public.client_intake_forms (client_request_id, client_user_id, therapist_user_id, presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, consent_to_treat)
  VALUES (_request_id, _uid, _therapist_user_id, NULLIF(trim(_presenting_concerns), ''), NULLIF(trim(_relevant_history), ''), NULLIF(trim(_current_medications), ''), NULLIF(trim(_safety_considerations), ''), NULLIF(trim(_goals_for_therapy), ''), true);
  RETURN _request_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid, text, text, text, text, text, text, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid, text, text, text, text, text, text, boolean) TO authenticated;

-- Therapists cannot accept a request that has no intake form.
CREATE OR REPLACE FUNCTION public.enforce_request_intake_before_accept()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status IS DISTINCT FROM 'accepted'
     AND NOT EXISTS (SELECT 1 FROM public.client_intake_forms WHERE client_request_id = NEW.id) THEN
    RAISE EXCEPTION 'intake_required';
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_request_intake_before_accept ON public.client_requests;
CREATE TRIGGER trg_request_intake_before_accept BEFORE UPDATE ON public.client_requests
FOR EACH ROW EXECUTE FUNCTION public.enforce_request_intake_before_accept();

CREATE OR REPLACE FUNCTION public.notify_therapist_of_intake_submission()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.therapist_client_id IS NOT NULL THEN
    PERFORM public._create_notification(NEW.therapist_user_id, 'client_intake_submitted', 'A client submitted their intake form',
      'Their presenting concerns and background are ready for you to review before your next session.',
      '/therapist?tab=workspace&client=' || NEW.client_user_id,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'client_id', NEW.client_user_id));
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_therapist_of_intake_submission ON public.client_intake_forms;
CREATE TRIGGER trg_notify_therapist_of_intake_submission AFTER INSERT ON public.client_intake_forms
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_intake_submission();

CREATE OR REPLACE FUNCTION public.on_client_request_response()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _tc_id uuid;
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS DISTINCT FROM 'accepted') THEN
    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (NEW.therapist_user_id, NEW.client_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id)
    DO UPDATE SET status = 'active', connected_at = COALESCE(public.therapist_clients.connected_at, now())
    RETURNING id INTO _tc_id;
    UPDATE public.client_intake_forms SET therapist_client_id = _tc_id WHERE client_request_id = NEW.id AND therapist_client_id IS NULL;
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_accepted', 'Connection request accepted', 'Your therapist accepted your connection request.', '/connections?tab=connected');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'accepted', 'client_requests', NEW.id);
  ELSIF NEW.status = 'declined' AND (OLD.status IS DISTINCT FROM 'declined') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_declined', 'Connection request update', 'Your therapist has responded to your request.', '/connections?tab=declined');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'declined', 'client_requests', NEW.id);
  ELSIF NEW.status = 'cancelled' AND (OLD.status IS DISTINCT FROM 'cancelled') THEN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'cancelled', 'client_requests', NEW.id);
  ELSIF NEW.status = 'expired' AND (OLD.status IS DISTINCT FROM 'expired') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_request_expired', 'Connection request expired', 'Your connection request expired without a response. You can send a new one anytime.', '/therapists');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'expired', 'client_requests', NEW.id);
  END IF;
  RETURN NEW;
END; $$;

DROP FUNCTION IF EXISTS public.get_client_request_preview(uuid);
CREATE FUNCTION public.get_client_request_preview(_request_id uuid)
RETURNS TABLE (
  request_id uuid, status text, created_at timestamptz, expires_at timestamptz, message text,
  display_name text, pronouns text, support_goals text[], custom_goals text[], onboarding_goals text[],
  session_format text, typical_availability text, support_preference text, age_range text, country text,
  intake_presenting_concerns text, intake_relevant_history text, intake_current_medications text,
  intake_safety_considerations text, intake_goals_for_therapy text, intake_submitted_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT cr.id, cr.status, cr.created_at, cr.expires_at, cr.message,
    COALESCE(p.public_display_name, p.nickname, 'Client'),
    p.pronouns, p.support_goals, p.custom_onboarding_goals, p.onboarding_goals,
    p.session_format, p.typical_availability, p.support_preference, p.age_range, p.country,
    cif.presenting_concerns, cif.relevant_history, cif.current_medications,
    cif.safety_considerations, cif.goals_for_therapy, cif.submitted_at
  FROM public.client_requests cr
  LEFT JOIN public.profiles p ON p.id = cr.client_user_id
  LEFT JOIN public.client_intake_forms cif ON cif.client_request_id = cr.id
  WHERE cr.id = _request_id AND cr.therapist_user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION public.get_client_request_preview(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.get_client_request_preview(uuid) TO authenticated;