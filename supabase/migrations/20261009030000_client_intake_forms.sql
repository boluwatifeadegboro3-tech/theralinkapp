-- New-client clinical context today is only free-text profile fields
-- (onboarding_goals, support_goals, coping_patterns, notes) with no
-- structured presenting-problem/history/consent-to-treat capture. This adds
-- a one-per-connection structured intake form the client fills in once
-- they're connected, and the therapist reads from their client view.
CREATE TABLE public.client_intake_forms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_client_id UUID NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  client_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  presenting_concerns TEXT,
  relevant_history TEXT,
  current_medications TEXT,
  safety_considerations TEXT,
  goals_for_therapy TEXT,
  consent_to_treat BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (therapist_client_id)
);

CREATE INDEX idx_client_intake_forms_client ON public.client_intake_forms(client_user_id);
CREATE INDEX idx_client_intake_forms_therapist ON public.client_intake_forms(therapist_user_id);

ALTER TABLE public.client_intake_forms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own intake form"
ON public.client_intake_forms FOR SELECT
USING (client_user_id = auth.uid());

CREATE POLICY "Clients can submit their intake form"
ON public.client_intake_forms FOR INSERT
WITH CHECK (client_user_id = auth.uid());

CREATE POLICY "Clients can update their intake form"
ON public.client_intake_forms FOR UPDATE
USING (client_user_id = auth.uid())
WITH CHECK (client_user_id = auth.uid());

CREATE POLICY "Therapists can view their clients' intake forms"
ON public.client_intake_forms FOR SELECT
USING (therapist_user_id = auth.uid());

CREATE POLICY "Admins can view all intake forms"
ON public.client_intake_forms FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.notify_therapist_of_intake_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public._create_notification(
    NEW.therapist_user_id,
    'client_intake_submitted',
    'A client submitted their intake form',
    'Their presenting concerns and background are ready for you to review before your next session.',
    '/therapist?tab=workspace&client=' || NEW.client_user_id,
    jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'client_id', NEW.client_user_id)
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_therapist_of_intake_submission
AFTER INSERT ON public.client_intake_forms
FOR EACH ROW
EXECUTE FUNCTION public.notify_therapist_of_intake_submission();
