ALTER TABLE public.session_slot_proposals
  ADD COLUMN IF NOT EXISTS session_fee numeric CHECK (session_fee IS NULL OR (session_fee > 0 AND session_fee <= 10000)),
  ADD COLUMN IF NOT EXISTS fee_currency text NOT NULL DEFAULT 'gbp' CHECK (fee_currency IN ('gbp','usd','eur','cad','aud'));

ALTER TABLE public.session_charges
  ADD COLUMN IF NOT EXISTS slot_proposal_id uuid REFERENCES public.session_slot_proposals(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS slot_index integer CHECK (slot_index IS NULL OR slot_index BETWEEN 1 AND 3),
  ADD COLUMN IF NOT EXISTS video_session_id uuid REFERENCES public.therapist_client_video_sessions(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS session_charges_slot_proposal_idx ON public.session_charges(slot_proposal_id);

-- Clients may only decline a pending proposal; everything else stays therapist/server-owned.
CREATE OR REPLACE FUNCTION public.guard_client_proposal_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- server/service role
  IF EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.id = OLD.therapist_client_id AND tc.therapist_user_id = auth.uid()) THEN
    RETURN NEW;
  END IF;
  IF current_setting('theralink.confirming_booking', true) = 'on' THEN RETURN NEW; END IF;
  IF NOT (OLD.status = 'pending' AND NEW.status = 'declined'
          AND NEW.slot_1 IS NOT DISTINCT FROM OLD.slot_1 AND NEW.slot_2 IS NOT DISTINCT FROM OLD.slot_2
          AND NEW.slot_3 IS NOT DISTINCT FROM OLD.slot_3 AND NEW.session_fee IS NOT DISTINCT FROM OLD.session_fee
          AND NEW.fee_currency IS NOT DISTINCT FROM OLD.fee_currency
          AND NEW.duration_minutes IS NOT DISTINCT FROM OLD.duration_minutes
          AND NEW.accepted_slot_index IS NOT DISTINCT FROM OLD.accepted_slot_index) THEN
    RAISE EXCEPTION 'clients_can_only_decline';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_client_proposal_update ON public.session_slot_proposals;
CREATE TRIGGER guard_client_proposal_update BEFORE UPDATE ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.guard_client_proposal_update();

CREATE OR REPLACE FUNCTION public.accept_session_slot_proposal(p_proposal_id uuid, p_slot_index integer)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_prop public.session_slot_proposals%ROWTYPE;
  v_tc public.therapist_clients%ROWTYPE;
  v_slot timestamptz;
  v_session_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO v_prop FROM public.session_slot_proposals WHERE id = p_proposal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'proposal_not_found'; END IF;
  IF v_prop.status <> 'pending' THEN RAISE EXCEPTION 'proposal_not_pending'; END IF;
  IF v_prop.expires_at IS NOT NULL AND v_prop.expires_at < now() THEN RAISE EXCEPTION 'proposal_expired'; END IF;
  SELECT * INTO v_tc FROM public.therapist_clients WHERE id = v_prop.therapist_client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'relationship_not_found'; END IF;
  IF auth.uid() <> v_tc.therapist_user_id AND auth.uid() <> v_tc.client_user_id THEN RAISE EXCEPTION 'forbidden'; END IF;
  -- Paid times are confirmed only by verified payment.
  IF v_prop.session_fee IS NOT NULL THEN RAISE EXCEPTION 'payment_required'; END IF;
  v_slot := CASE p_slot_index WHEN 1 THEN v_prop.slot_1 WHEN 2 THEN v_prop.slot_2 WHEN 3 THEN v_prop.slot_3 ELSE NULL END;
  IF v_slot IS NULL THEN RAISE EXCEPTION 'invalid_slot'; END IF;
  INSERT INTO public.therapist_client_video_sessions (therapist_client_id, room_name, scheduled_for, duration_minutes, status, created_by)
  VALUES (v_prop.therapist_client_id, 'tl-' || replace(gen_random_uuid()::text, '-', ''), v_slot, COALESCE(v_prop.duration_minutes, 60), 'scheduled', auth.uid())
  RETURNING id INTO v_session_id;
  UPDATE public.session_slot_proposals SET status = 'accepted', accepted_slot_index = p_slot_index WHERE id = p_proposal_id;
  RETURN v_session_id;
END;
$function$;

-- Server-only: after Stripe payment is verified, confirm the booked time.
-- Returns the session id, or NULL when the proposal can no longer be booked (caller refunds).
CREATE OR REPLACE FUNCTION public.confirm_paid_session_booking(p_charge_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_charge public.session_charges%ROWTYPE;
  v_prop public.session_slot_proposals%ROWTYPE;
  v_slot timestamptz;
  v_session_id uuid;
BEGIN
  SELECT * INTO v_charge FROM public.session_charges WHERE id = p_charge_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'charge_not_found'; END IF;
  IF v_charge.video_session_id IS NOT NULL THEN RETURN v_charge.video_session_id; END IF;
  UPDATE public.session_charges SET paid_status = 'paid', paid_via = 'card', paid_at = COALESCE(paid_at, now()) WHERE id = p_charge_id;
  IF v_charge.slot_proposal_id IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO v_prop FROM public.session_slot_proposals WHERE id = v_charge.slot_proposal_id FOR UPDATE;
  IF NOT FOUND OR v_prop.status <> 'pending' THEN RETURN NULL; END IF;
  v_slot := CASE v_charge.slot_index WHEN 1 THEN v_prop.slot_1 WHEN 2 THEN v_prop.slot_2 WHEN 3 THEN v_prop.slot_3 ELSE NULL END;
  IF v_slot IS NULL THEN RETURN NULL; END IF;
  INSERT INTO public.therapist_client_video_sessions (therapist_client_id, room_name, scheduled_for, duration_minutes, status, created_by)
  VALUES (v_prop.therapist_client_id, 'tl-' || replace(gen_random_uuid()::text, '-', ''), v_slot, COALESCE(v_prop.duration_minutes, 60), 'scheduled', v_charge.client_id)
  RETURNING id INTO v_session_id;
  PERFORM set_config('theralink.confirming_booking', 'on', true);
  UPDATE public.session_slot_proposals SET status = 'accepted', accepted_slot_index = v_charge.slot_index WHERE id = v_prop.id;
  UPDATE public.session_charges SET video_session_id = v_session_id WHERE id = p_charge_id;
  RETURN v_session_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_paid_session_booking(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_paid_session_booking(uuid) TO service_role;

CREATE TABLE public.therapist_treatment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL,
  client_user_id uuid NOT NULL,
  presenting_concerns text NOT NULL DEFAULT '' CHECK (char_length(presenting_concerns) <= 4000),
  goals text NOT NULL DEFAULT '' CHECK (char_length(goals) <= 4000),
  approach text NOT NULL DEFAULT '' CHECK (char_length(approach) <= 4000),
  between_sessions text NOT NULL DEFAULT '' CHECK (char_length(between_sessions) <= 4000),
  review_date date,
  shared_with_client boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (therapist_user_id, client_user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_treatment_plans TO authenticated;
GRANT ALL ON public.therapist_treatment_plans TO service_role;
ALTER TABLE public.therapist_treatment_plans ENABLE ROW LEVEL SECURITY;
CREATE INDEX therapist_treatment_plans_client_idx ON public.therapist_treatment_plans(client_user_id);
CREATE POLICY "Therapist or shared client reads plan" ON public.therapist_treatment_plans FOR SELECT TO authenticated
  USING (therapist_user_id = (select auth.uid()) OR (client_user_id = (select auth.uid()) AND shared_with_client));
CREATE POLICY "Therapist creates plan for connected client" ON public.therapist_treatment_plans FOR INSERT TO authenticated
  WITH CHECK (therapist_user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.therapist_user_id = (select auth.uid()) AND tc.client_user_id = therapist_treatment_plans.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist updates plan for connected client" ON public.therapist_treatment_plans FOR UPDATE TO authenticated
  USING (therapist_user_id = (select auth.uid()))
  WITH CHECK (therapist_user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.therapist_user_id = (select auth.uid()) AND tc.client_user_id = therapist_treatment_plans.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist deletes own plan" ON public.therapist_treatment_plans FOR DELETE TO authenticated
  USING (therapist_user_id = (select auth.uid()));
CREATE TRIGGER therapist_treatment_plans_touch BEFORE UPDATE ON public.therapist_treatment_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();