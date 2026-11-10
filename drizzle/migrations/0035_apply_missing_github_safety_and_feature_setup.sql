CREATE OR REPLACE FUNCTION public.enforce_therapist_clients_therapist_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() = OLD.therapist_user_id AND auth.uid() <> OLD.client_user_id THEN
    IF NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id
       OR NEW.client_user_id IS DISTINCT FROM OLD.client_user_id
       OR NEW.is_demo IS DISTINCT FROM OLD.is_demo
       OR NEW.external_client_id IS DISTINCT FROM OLD.external_client_id
       OR NEW.invited_at IS DISTINCT FROM OLD.invited_at
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Therapists cannot change the identity of a client connection' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_enforce_therapist_clients_therapist_update ON public.therapist_clients;
CREATE TRIGGER trg_enforce_therapist_clients_therapist_update
  BEFORE UPDATE ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.enforce_therapist_clients_therapist_update();

CREATE TABLE IF NOT EXISTS public.user_stripe_customers (
  user_id uuid PRIMARY KEY,
  stripe_customer_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.user_stripe_customers TO service_role;
ALTER TABLE public.user_stripe_customers ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.session_charges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL,
  client_id uuid NOT NULL,
  session_request_id uuid REFERENCES public.session_requests(id) ON DELETE SET NULL,
  session_date date NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'usd',
  cpt_code text,
  diagnosis_code text,
  paid_status text NOT NULL DEFAULT 'unpaid' CHECK (paid_status IN ('unpaid','paid','waived')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_charges TO authenticated;
GRANT ALL ON public.session_charges TO service_role;
ALTER TABLE public.session_charges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Therapists manage their own session charges" ON public.session_charges
  FOR ALL TO authenticated USING (therapist_id = auth.uid()) WITH CHECK (therapist_id = auth.uid());
CREATE POLICY "Clients view their own session charges" ON public.session_charges
  FOR SELECT TO authenticated USING (client_id = auth.uid());
CREATE INDEX IF NOT EXISTS session_charges_therapist_id_idx ON public.session_charges (therapist_id);
CREATE INDEX IF NOT EXISTS session_charges_client_id_idx ON public.session_charges (client_id);

ALTER TABLE public.session_requests
  ADD COLUMN IF NOT EXISTS rescheduled_from_id uuid REFERENCES public.session_requests(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.handle_user_email_updated()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.profiles SET email = NEW.email WHERE id = NEW.id;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE ON auth.users FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.handle_user_email_updated();
UPDATE public.profiles p SET email = u.email FROM auth.users u
WHERE p.id = u.id AND p.email IS DISTINCT FROM u.email;

CREATE TABLE IF NOT EXISTS public.pending_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  first_entered_at timestamptz NOT NULL DEFAULT now(),
  last_entered_at timestamptz NOT NULL DEFAULT now(),
  reminder_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pending_signups_email_unique UNIQUE (email)
);
GRANT ALL ON public.pending_signups TO service_role;
ALTER TABLE public.pending_signups ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_pending_signups_reminder_lookup
  ON public.pending_signups (first_entered_at) WHERE reminder_sent_at IS NULL;

CREATE TABLE IF NOT EXISTS public.legal_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('client_terms','therapist_agreement')),
  version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.legal_acceptances TO authenticated;
GRANT ALL ON public.legal_acceptances TO service_role;
CREATE INDEX IF NOT EXISTS idx_legal_acceptances_user ON public.legal_acceptances (user_id);
ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own legal acceptances" ON public.legal_acceptances
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can record own legal acceptances" ON public.legal_acceptances
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.therapist_waitlist (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_user_id uuid NOT NULL,
  client_user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','notified','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz
);
GRANT SELECT, INSERT, DELETE ON public.therapist_waitlist TO authenticated;
GRANT ALL ON public.therapist_waitlist TO service_role;
CREATE UNIQUE INDEX IF NOT EXISTS therapist_waitlist_unique_waiting
  ON public.therapist_waitlist(therapist_user_id, client_user_id) WHERE status = 'waiting';
CREATE INDEX IF NOT EXISTS idx_therapist_waitlist_therapist ON public.therapist_waitlist(therapist_user_id);
CREATE INDEX IF NOT EXISTS idx_therapist_waitlist_client ON public.therapist_waitlist(client_user_id);
ALTER TABLE public.therapist_waitlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clients can view own waitlist entries" ON public.therapist_waitlist
  FOR SELECT TO authenticated USING (client_user_id = auth.uid());
CREATE POLICY "Clients can join a waitlist" ON public.therapist_waitlist
  FOR INSERT TO authenticated WITH CHECK (client_user_id = auth.uid());
CREATE POLICY "Clients can leave a waitlist" ON public.therapist_waitlist
  FOR DELETE TO authenticated USING (client_user_id = auth.uid());
CREATE POLICY "Therapists can view their own waitlist" ON public.therapist_waitlist
  FOR SELECT TO authenticated USING (therapist_user_id = auth.uid());
CREATE POLICY "Admins can view all waitlist entries" ON public.therapist_waitlist
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.notify_waitlist_on_accepting_clients()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_row record;
BEGIN
  FOR v_row IN SELECT id, client_user_id FROM public.therapist_waitlist
    WHERE therapist_user_id = NEW.id AND status = 'waiting'
  LOOP
    PERFORM public._create_notification(
      v_row.client_user_id,
      'therapist_accepting_clients',
      'A therapist you were waiting for is accepting new clients',
      'They have reopened to new clients. You can now send a connection request.',
      '/therapists/' || NEW.id,
      jsonb_build_object('therapist_id', NEW.id)
    );
    UPDATE public.therapist_waitlist SET status = 'notified', notified_at = now() WHERE id = v_row.id;
  END LOOP;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_waitlist_on_accepting_clients ON public.profiles;
CREATE TRIGGER trg_notify_waitlist_on_accepting_clients
AFTER UPDATE ON public.profiles FOR EACH ROW
WHEN (COALESCE(OLD.public_accepting_clients, true) IS DISTINCT FROM COALESCE(NEW.public_accepting_clients, true)
      AND COALESCE(NEW.public_accepting_clients, true) = true)
EXECUTE FUNCTION public.notify_waitlist_on_accepting_clients();

CREATE TABLE IF NOT EXISTS public.feature_flags (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  enabled boolean NOT NULL DEFAULT false,
  rollout_percentage integer NOT NULL DEFAULT 100 CHECK (rollout_percentage BETWEEN 0 AND 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.feature_flags TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view feature flags" ON public.feature_flags FOR SELECT USING (true);
CREATE POLICY "Admins can manage feature flags" ON public.feature_flags
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.prevent_circle_member_self_status_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND auth.uid() = OLD.user_id
     AND NOT has_role(auth.uid(), 'admin'::app_role)
     AND NOT is_assigned_circle_moderator(OLD.circle_id, auth.uid())
     AND NOT (
       current_setting('theralink.circle_self_join_rpc', true) = 'on'
       AND OLD.status = 'waitlist'::circle_member_status
       AND NEW.status = 'active'::circle_member_status
     )
  THEN
    RAISE EXCEPTION 'Members cannot change their own circle membership status';
  END IF;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.join_circle(p_circle_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_max_size integer;
  v_active_count integer;
  v_is_staff boolean;
  v_existing record;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501'; END IF;
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id;
  IF v_max_size IS NULL THEN RAISE EXCEPTION 'Circle not found'; END IF;
  v_is_staff := has_role(v_user_id, 'admin'::app_role) OR has_role(v_user_id, 'moderator'::app_role);
  IF NOT v_is_staff AND EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE user_id = v_user_id AND status = 'active'::circle_member_status AND circle_id <> p_circle_id
  ) THEN
    RAISE EXCEPTION 'Already an active member of another circle' USING ERRCODE = 'P0001';
  END IF;
  SELECT * INTO v_existing FROM public.circle_members WHERE circle_id = p_circle_id AND user_id = v_user_id;
  SELECT count(*) INTO v_active_count FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;
  IF v_existing.id IS NOT NULL THEN
    IF v_existing.status = 'active'::circle_member_status THEN RETURN 'already_active'; END IF;
    IF v_active_count >= v_max_size AND NOT v_is_staff THEN RETURN 'waitlist'; END IF;
    PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
    UPDATE public.circle_members SET status = 'active'::circle_member_status WHERE id = v_existing.id;
    PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
    RETURN 'active';
  END IF;
  IF v_active_count >= v_max_size AND NOT v_is_staff THEN
    INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'waitlist');
    RETURN 'waitlist';
  END IF;
  INSERT INTO public.circle_members (circle_id, user_id, status) VALUES (p_circle_id, v_user_id, 'active');
  RETURN 'active';
END; $$;
REVOKE ALL ON FUNCTION public.join_circle(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_circle(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.promote_own_circle_membership(p_circle_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501'; END IF;
  PERFORM set_config('theralink.circle_self_join_rpc', 'on', true);
  UPDATE public.circle_members SET status = 'active'::circle_member_status
  WHERE circle_id = p_circle_id AND user_id = v_user_id AND status = 'waitlist'::circle_member_status;
  PERFORM set_config('theralink.circle_self_join_rpc', 'off', true);
END; $$;
REVOKE ALL ON FUNCTION public.promote_own_circle_membership(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_own_circle_membership(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.advance_circle_waitlist(p_circle_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_max_size integer; v_active_count integer; v_next record;
BEGIN
  SELECT max_size INTO v_max_size FROM public.circles WHERE id = p_circle_id;
  IF v_max_size IS NULL THEN RETURN; END IF;
  SELECT count(*) INTO v_active_count FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'active'::circle_member_status;
  IF v_active_count >= v_max_size THEN RETURN; END IF;
  SELECT * INTO v_next FROM public.circle_members
    WHERE circle_id = p_circle_id AND status = 'waitlist'::circle_member_status
    ORDER BY joined_at ASC LIMIT 1;
  IF v_next.id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites
    WHERE circle_id = p_circle_id AND user_id = v_next.user_id AND status = 'pending'
  ) THEN
    INSERT INTO public.circle_waitlist_invites (circle_id, user_id, status) VALUES (p_circle_id, v_next.user_id, 'pending');
  END IF;
END; $$;
REVOKE ALL ON FUNCTION public.advance_circle_waitlist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.advance_circle_waitlist(uuid) TO authenticated;

DROP POLICY IF EXISTS "Active members can report incidents in their own circle" ON public.moderation_logs;
CREATE POLICY "Active members can report incidents in their own circle" ON public.moderation_logs
FOR INSERT TO authenticated
WITH CHECK (
  reporter_user_id = auth.uid()
  AND EXISTS (SELECT 1 FROM public.circle_members
    WHERE circle_id = moderation_logs.circle_id AND user_id = auth.uid() AND status = 'active'::circle_member_status)
);

CREATE OR REPLACE FUNCTION public.scan_text_for_risk(p_text text)
RETURNS TABLE(flagged boolean, terms text[]) LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE
  CRISIS_KEYWORDS CONSTANT text[] := ARRAY[
    'suicide','suicidal','kill myself','kill me','end my life','end it all',
    'end it','can''t go on','cannot go on','want to die','wanna die',
    'hurt myself','no reason to live','better off dead',
    'self-harm','self harm','selfharm','cut myself','overdose',
    'raped','rape','sexual assault','abused me','abusing me',
    'he hits me','she hits me','beats me','beating me',
    'not safe at home','not safe right now','i am in danger','i''m in danger',
    'threatened to kill','going to hurt me','he is here','she is here'];
  HARM_TO_OTHERS_KEYWORDS CONSTANT text[] := ARRAY[
    'kill him','kill her','kill them','want to kill him','want to kill her',
    'want to kill them','going to kill him','going to kill her','going to kill them',
    'want to hurt him','want to hurt her','want to hurt them',
    'going to hurt him','going to hurt her','going to hurt them',
    'want to hurt someone','going to hurt someone',
    'he deserves to die','she deserves to die','they deserve to die'];
  HISTORICAL_MARKERS CONSTANT text[] := ARRAY[
    'was raped','was assaulted','was abused','used to','years ago',
    'when i was a child','as a child','happened to me','survivor of','in the past','growing up'];
  ACUTE_OVERRIDE_KEYWORDS CONSTANT text[] := ARRAY[
    'suicide','suicidal','kill myself','end my life','want to die','hurt myself','overdose'];
  ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS CONSTANT text[] := ARRAY[
    'kill him','kill her','kill them','want to kill him','want to kill her',
    'want to kill them','going to kill him','going to kill her','going to kill them'];
  v_lower text; v_segments text[]; v_segment text;
  v_self_hits text[] := '{}'; v_other_hits text[] := '{}';
  v_is_historical boolean; v_self_pool text[]; v_other_pool text[]; v_kw text;
BEGIN
  IF p_text IS NULL OR p_text = '' THEN
    RETURN QUERY SELECT false, ARRAY[]::text[]; RETURN;
  END IF;
  v_lower := lower(p_text);
  v_segments := regexp_split_to_array(v_lower, '[.!?\n]+');
  FOREACH v_segment IN ARRAY v_segments LOOP
    v_segment := trim(v_segment);
    CONTINUE WHEN v_segment = '';
    v_is_historical := false;
    FOREACH v_kw IN ARRAY HISTORICAL_MARKERS LOOP
      IF position(v_kw IN v_segment) > 0 THEN v_is_historical := true; EXIT; END IF;
    END LOOP;
    IF v_is_historical THEN
      v_self_pool := ACUTE_OVERRIDE_KEYWORDS; v_other_pool := ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS;
    ELSE
      v_self_pool := CRISIS_KEYWORDS; v_other_pool := HARM_TO_OTHERS_KEYWORDS;
    END IF;
    FOREACH v_kw IN ARRAY v_self_pool LOOP
      IF position(v_kw IN v_segment) > 0 AND NOT (v_kw = ANY(v_self_hits)) THEN v_self_hits := array_append(v_self_hits, v_kw); END IF;
    END LOOP;
    FOREACH v_kw IN ARRAY v_other_pool LOOP
      IF position(v_kw IN v_segment) > 0 AND NOT (v_kw = ANY(v_other_hits)) THEN v_other_hits := array_append(v_other_hits, v_kw); END IF;
    END LOOP;
  END LOOP;
  RETURN QUERY SELECT
    (COALESCE(array_length(v_self_hits,1),0) > 0 OR COALESCE(array_length(v_other_hits,1),0) > 0),
    v_self_hits || v_other_hits;
END; $$;

CREATE OR REPLACE FUNCTION public.auto_flag_risky_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_flagged boolean; v_terms text[]; v_client_id uuid;
BEGIN
  SELECT s.flagged, s.terms INTO v_flagged, v_terms FROM public.scan_text_for_risk(NEW.content) s;
  IF NOT v_flagged THEN RETURN NEW; END IF;
  NEW.risk_flagged := true;
  NEW.risk_terms := v_terms;
  SELECT client_user_id INTO v_client_id FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF v_client_id IS NOT NULL THEN
    INSERT INTO public.risk_flags (user_id, reason, resolved)
    VALUES (v_client_id,
      CASE WHEN v_client_id = NEW.sender_id
        THEN 'Crisis language in client message: ' || array_to_string(v_terms, ', ')
        ELSE 'Crisis language in a therapist message to this client: ' || array_to_string(v_terms, ', ')
      END, false);
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_auto_flag_risky_message ON public.therapist_client_messages;
CREATE TRIGGER trg_auto_flag_risky_message
BEFORE INSERT ON public.therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION public.auto_flag_risky_message();

CREATE OR REPLACE FUNCTION public.unshare_history_on_disconnect()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.check_ins SET is_shared_with_therapist = false
  WHERE user_id = NEW.client_user_id
    AND is_shared_with_therapist IS DISTINCT FROM false
    AND NOT EXISTS (SELECT 1 FROM public.therapist_clients tc2
      WHERE tc2.client_user_id = NEW.client_user_id AND tc2.status = 'active' AND tc2.id <> NEW.id);
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_unshare_history_on_disconnect ON public.therapist_clients;
CREATE TRIGGER trg_unshare_history_on_disconnect
AFTER UPDATE OF status ON public.therapist_clients FOR EACH ROW
WHEN (NEW.status = 'ended' AND OLD.status IS DISTINCT FROM 'ended')
EXECUTE FUNCTION public.unshare_history_on_disconnect();

CREATE OR REPLACE FUNCTION public.enforce_message_length()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF char_length(NEW.content) > 2000 THEN
    RAISE EXCEPTION 'message_too_long' USING ERRCODE = '22001';
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_enforce_message_length ON public.therapist_client_messages;
CREATE TRIGGER trg_enforce_message_length
BEFORE INSERT ON public.therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION public.enforce_message_length();

CREATE OR REPLACE FUNCTION public.validate_application_required_fields()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF length(trim(coalesce(NEW.full_name,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: full_name' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.professional_title,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: professional_title' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.license_type,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: license_type' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.license_number,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: license_number' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.bio,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: bio' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.welcome_message,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: welcome_message' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.first_session_expectations,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: first_session_expectations' USING ERRCODE = '23502'; END IF;
  IF length(trim(coalesce(NEW.treatment_philosophy,''))) = 0 THEN RAISE EXCEPTION 'application_missing_required_field: treatment_philosophy' USING ERRCODE = '23502'; END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_validate_application_required_fields ON public.therapist_applications;
CREATE TRIGGER trg_validate_application_required_fields
BEFORE INSERT OR UPDATE ON public.therapist_applications FOR EACH ROW
WHEN (NEW.status = 'pending')
EXECUTE FUNCTION public.validate_application_required_fields();

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_weekly_review_unsubscribed boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_accessed ON public.audit_logs (user_id, accessed_at DESC);