-- Gate "request a connection" behind the intake form, except on a
-- therapist-sent invite (which never touches client_requests at all and
-- stays untouched by this migration).
--
-- Defensive step 0: client_intake_forms (20261009030000) is referenced
-- everywhere in the app with `supabase as any` and is absent from the
-- generated src/integrations/supabase/types.ts despite the migration
-- existing since 2026-10-09 — strong evidence it was never actually
-- applied to this project. Recreate it IF NOT EXISTS, identical to the
-- original definition, so everything below works whether or not that
-- migration ever actually ran. If it did already exist, this is a no-op.
CREATE TABLE IF NOT EXISTS public.client_intake_forms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_client_id UUID REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  client_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  presenting_concerns TEXT,
  relevant_history TEXT,
  current_medications TEXT,
  safety_considerations TEXT,
  goals_for_therapy TEXT,
  consent_to_treat BOOLEAN NOT NULL DEFAULT false,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_client_intake_forms_client ON public.client_intake_forms(client_user_id);
CREATE INDEX IF NOT EXISTS idx_client_intake_forms_therapist ON public.client_intake_forms(therapist_user_id);

ALTER TABLE public.client_intake_forms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Clients can view own intake form" ON public.client_intake_forms;
CREATE POLICY "Clients can view own intake form"
ON public.client_intake_forms FOR SELECT
USING (client_user_id = auth.uid());

DROP POLICY IF EXISTS "Therapists can view their clients' intake forms" ON public.client_intake_forms;
CREATE POLICY "Therapists can view their clients' intake forms"
ON public.client_intake_forms FOR SELECT
USING (therapist_user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can view all intake forms" ON public.client_intake_forms;
CREATE POLICY "Admins can view all intake forms"
ON public.client_intake_forms FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- 1. Schema: let an intake form attach to a still-pending client_requests
-- row instead of only an already-active therapist_clients connection.
ALTER TABLE public.client_intake_forms
  ALTER COLUMN therapist_client_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS client_request_id UUID REFERENCES public.client_requests(id) ON DELETE CASCADE;

ALTER TABLE public.client_intake_forms
  DROP CONSTRAINT IF EXISTS client_intake_forms_therapist_client_id_key; -- was UNIQUE(therapist_client_id)

ALTER TABLE public.client_intake_forms
  DROP CONSTRAINT IF EXISTS client_intake_forms_link_check;
ALTER TABLE public.client_intake_forms
  ADD CONSTRAINT client_intake_forms_link_check
  CHECK (therapist_client_id IS NOT NULL OR client_request_id IS NOT NULL);

DROP INDEX IF EXISTS client_intake_forms_unique_tc;
CREATE UNIQUE INDEX client_intake_forms_unique_tc
  ON public.client_intake_forms(therapist_client_id) WHERE therapist_client_id IS NOT NULL;
DROP INDEX IF EXISTS client_intake_forms_unique_cr;
CREATE UNIQUE INDEX client_intake_forms_unique_cr
  ON public.client_intake_forms(client_request_id) WHERE client_request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_client_intake_forms_client_request ON public.client_intake_forms(client_request_id);

GRANT SELECT, INSERT, UPDATE ON public.client_intake_forms TO authenticated;
GRANT ALL ON public.client_intake_forms TO service_role;

-- 2. RLS fix: the original INSERT/UPDATE policies only checked
-- client_user_id = auth.uid(), never that the linked row actually belongs
-- to that client (unlike the sibling session_requests table). Close that
-- gap and support both linkage shapes.
DROP POLICY IF EXISTS "Clients can submit their intake form" ON public.client_intake_forms;
CREATE POLICY "Clients can submit their intake form"
ON public.client_intake_forms FOR INSERT TO authenticated
WITH CHECK (
  client_user_id = auth.uid()
  AND (
    (client_request_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.client_requests cr
      WHERE cr.id = client_intake_forms.client_request_id AND cr.client_user_id = auth.uid()
    ))
    OR
    (therapist_client_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = client_intake_forms.therapist_client_id AND tc.client_user_id = auth.uid()
    ))
  )
);

DROP POLICY IF EXISTS "Clients can update their intake form" ON public.client_intake_forms;
CREATE POLICY "Clients can update their intake form"
ON public.client_intake_forms FOR UPDATE TO authenticated
USING (client_user_id = auth.uid())
WITH CHECK (
  client_user_id = auth.uid()
  AND (
    (client_request_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.client_requests cr
      WHERE cr.id = client_intake_forms.client_request_id AND cr.client_user_id = auth.uid()
    ))
    OR
    (therapist_client_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = client_intake_forms.therapist_client_id AND tc.client_user_id = auth.uid()
    ))
  )
);

-- 3. Restore a regression: 20261014121000 added a discoverable/approved
-- check to client_requests' INSERT policy, but 20261016130000's DROP
-- POLICY + CREATE POLICY for the same policy name fully replaced it with
-- only the "not already actively connected" check, silently dropping the
-- discoverable/approved gate. Restore both together, since the RPC below
-- (SECURITY DEFINER, bypasses RLS) is about to become the sole write path
-- for client-initiated requests and must re-implement whatever this policy
-- intends — composing them here keeps the two from silently fighting again.
DROP POLICY IF EXISTS "Clients can create their own requests" ON public.client_requests;
CREATE POLICY "Clients can create their own requests"
  ON public.client_requests FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = client_user_id
    AND status = 'pending'
    AND NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = client_requests.client_user_id
        AND tc.therapist_user_id = client_requests.therapist_user_id
        AND tc.status = 'active'
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles pr
      WHERE pr.id = client_requests.therapist_user_id
      AND pr.discoverable = true
      AND pr.discoverable_status = 'approved'
    )
  );

-- 4. Atomic submission: request + intake form in one statement-level unit,
-- so a mid-flow failure can never strand a connection request with no
-- attached intake data (the two-insert alternative could do exactly that
-- on a dropped connection, a rejected second insert, etc. — the same class
-- of silent failure already reported against the old post-connection form).
CREATE OR REPLACE FUNCTION public.submit_client_request_with_intake(
  _therapist_user_id uuid,
  _message text,
  _presenting_concerns text,
  _relevant_history text,
  _current_medications text,
  _safety_considerations text,
  _goals_for_therapy text,
  _consent_to_treat boolean
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _request_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;
  IF _therapist_user_id IS NULL THEN
    RAISE EXCEPTION 'therapist_required';
  END IF;
  IF _consent_to_treat IS NOT TRUE THEN
    RAISE EXCEPTION 'consent_required';
  END IF;

  -- SECURITY DEFINER bypasses RLS, so every guard the client_requests
  -- INSERT policy above enforces must be re-implemented here explicitly.
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.client_user_id = _uid AND tc.therapist_user_id = _therapist_user_id AND tc.status = 'active'
  ) THEN
    RAISE EXCEPTION 'already_connected';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles pr
    WHERE pr.id = _therapist_user_id AND pr.discoverable = true AND pr.discoverable_status = 'approved'
  ) THEN
    RAISE EXCEPTION 'therapist_not_available';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.client_requests cr
    WHERE cr.client_user_id = _uid AND cr.therapist_user_id = _therapist_user_id AND cr.status = 'pending'
  ) THEN
    RAISE EXCEPTION 'already_pending';
  END IF;

  BEGIN
    INSERT INTO public.client_requests (client_user_id, therapist_user_id, message, status)
    VALUES (_uid, _therapist_user_id, NULLIF(trim(_message), ''), 'pending')
    RETURNING id INTO _request_id;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'already_pending';
  END;
  -- fires trg_client_request_notify unchanged (notifies the therapist + connection_history 'requested')

  INSERT INTO public.client_intake_forms (
    client_request_id, client_user_id, therapist_user_id,
    presenting_concerns, relevant_history, current_medications,
    safety_considerations, goals_for_therapy, consent_to_treat
  ) VALUES (
    _request_id, _uid, _therapist_user_id,
    NULLIF(trim(_presenting_concerns), ''), NULLIF(trim(_relevant_history), ''),
    NULLIF(trim(_current_medications), ''), NULLIF(trim(_safety_considerations), ''),
    NULLIF(trim(_goals_for_therapy), ''), true
  );

  RETURN _request_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid, text, text, text, text, text, text, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid, text, text, text, text, text, text, boolean) TO authenticated;

-- 5. Suppress a duplicate therapist notification: only notify on the
-- post-connection fill-in/edit path (therapist_client_id set). A
-- pending-request submission (client_request_id set, therapist_client_id
-- still null) is already covered by the connection-request notification
-- client_requests' own insert trigger fires — without this guard the
-- therapist would get pinged twice for one action.
CREATE OR REPLACE FUNCTION public.notify_therapist_of_intake_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.therapist_client_id IS NOT NULL THEN
    PERFORM public._create_notification(
      NEW.therapist_user_id,
      'client_intake_submitted',
      'A client submitted their intake form',
      'Their presenting concerns and background are ready for you to review before your next session.',
      '/therapist?tab=workspace&client=' || NEW.client_user_id,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'client_id', NEW.client_user_id)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_therapist_of_intake_submission ON public.client_intake_forms;
CREATE TRIGGER trg_notify_therapist_of_intake_submission
AFTER INSERT ON public.client_intake_forms
FOR EACH ROW
EXECUTE FUNCTION public.notify_therapist_of_intake_submission();

-- 6. Backfill: when a request is accepted, attach its intake form to the
-- now-active therapist_clients row so IntakeFormCard.tsx, ClientDetailSheet
-- and the /intake/:connectionId edit page — all of which query by
-- therapist_client_id — keep working completely unchanged. Reproduces
-- on_client_request_response() in full (from 20261016131500) so the
-- declined/cancelled/expired branches aren't regressed by this replace.
CREATE OR REPLACE FUNCTION public.on_client_request_response()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _tc_id uuid;
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS DISTINCT FROM 'accepted') THEN
    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (NEW.therapist_user_id, NEW.client_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id)
    DO UPDATE SET status = 'active', connected_at = COALESCE(public.therapist_clients.connected_at, now())
    RETURNING id INTO _tc_id;

    UPDATE public.client_intake_forms
    SET therapist_client_id = _tc_id
    WHERE client_request_id = NEW.id AND therapist_client_id IS NULL;

    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_accepted', 'Connection request accepted',
      'Your therapist accepted your connection request.', '/connections?tab=connected');

    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'accepted', 'client_requests', NEW.id);

  ELSIF NEW.status = 'declined' AND (OLD.status IS DISTINCT FROM 'declined') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_declined', 'Connection request update',
      'Your therapist has responded to your request.', '/connections?tab=declined');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'declined', 'client_requests', NEW.id);

  ELSIF NEW.status = 'cancelled' AND (OLD.status IS DISTINCT FROM 'cancelled') THEN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'cancelled', 'client_requests', NEW.id);

  ELSIF NEW.status = 'expired' AND (OLD.status IS DISTINCT FROM 'expired') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_request_expired', 'Connection request expired',
      'Your connection request expired without a response. You can send a new one anytime.', '/therapists');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'expired', 'client_requests', NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

-- 7. Therapist review UI: surface the submitted intake answers on a still-
-- pending request so the therapist can see them before accepting/declining.
-- LEFT JOIN means a request pending from before this migration (no attached
-- intake row) simply returns nulls — the dialog's existing "not submitted"
-- fallback renders automatically, no backward-compat branching needed.
DROP FUNCTION IF EXISTS public.get_client_request_preview(uuid);
CREATE FUNCTION public.get_client_request_preview(_request_id uuid)
RETURNS TABLE (
  request_id uuid, status text, created_at timestamptz, expires_at timestamptz, message text,
  display_name text, pronouns text, support_goals text[], custom_goals text[], onboarding_goals text[],
  session_format text, typical_availability text, support_preference text, age_range text, country text,
  intake_presenting_concerns text, intake_relevant_history text, intake_current_medications text,
  intake_safety_considerations text, intake_goals_for_therapy text, intake_submitted_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    cr.id, cr.status, cr.created_at, cr.expires_at, cr.message,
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
