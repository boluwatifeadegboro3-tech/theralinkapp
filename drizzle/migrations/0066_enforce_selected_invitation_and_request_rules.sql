ALTER POLICY "Anyone can submit a public session request" ON public.public_session_requests WITH CHECK (
 status = 'new' AND responded_at IS NULL AND decline_reason IS NULL
 AND requester_email IS NOT NULL AND length(requester_email) BETWEEN 5 AND 254
 AND requester_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
 AND requester_name IS NOT NULL AND length(requester_name) BETWEEN 1 AND 120
 AND (context IS NULL OR length(context) <= 2000)
 AND (preferred_times IS NULL OR length(preferred_times) <= 500)
 AND EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id=public_session_requests.therapist_user_id AND pr.discoverable=true AND pr.discoverable_status='approved')
);
CREATE OR REPLACE FUNCTION public.promote_own_circle_membership(p_circle_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_user_id uuid:=auth.uid(); v_max_size integer; v_active_count integer;
BEGIN
 IF v_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated' USING ERRCODE='42501'; END IF;
 SELECT max_size INTO v_max_size FROM public.circles WHERE id=p_circle_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Circle not found' USING ERRCODE='P0002'; END IF;
 IF EXISTS(SELECT 1 FROM public.circle_members WHERE circle_id=p_circle_id AND user_id=v_user_id AND status='active') THEN RETURN; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.circle_waitlist_invites WHERE circle_id=p_circle_id AND user_id=v_user_id AND status IN ('pending','accepted') AND expires_at>now()) THEN
 RAISE EXCEPTION 'No valid waitlist invitation for this circle' USING ERRCODE='42501'; END IF;
 SELECT count(*) INTO v_active_count FROM public.circle_members WHERE circle_id=p_circle_id AND status='active';
 IF v_max_size IS NOT NULL AND v_active_count>=v_max_size THEN RAISE EXCEPTION 'This circle is full' USING ERRCODE='23514'; END IF;
 PERFORM set_config('theralink.circle_self_join_rpc','on',true);
 UPDATE public.circle_members SET status='active' WHERE circle_id=p_circle_id AND user_id=v_user_id AND status='waitlist';
 PERFORM set_config('theralink.circle_self_join_rpc','off',true);
END $$;
REVOKE ALL ON FUNCTION public.promote_own_circle_membership(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.promote_own_circle_membership(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.enforce_active_client_capacity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status IS DISTINCT FROM 'active' OR NEW.client_user_id IS NULL OR NEW.is_demo IS TRUE THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.status='active' AND OLD.therapist_user_id=NEW.therapist_user_id AND OLD.client_user_id=NEW.client_user_id THEN RETURN NEW; END IF;
 END IF;
 -- Serialize all new connections for this practitioner, including invitation RPCs.
 PERFORM 1 FROM public.profiles WHERE id=NEW.therapist_user_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.therapist_clients WHERE therapist_user_id=NEW.therapist_user_id AND client_user_id=NEW.client_user_id AND status='active') THEN RETURN NEW; END IF;
 IF NOT public.therapist_has_client_capacity(NEW.therapist_user_id) THEN
  RAISE EXCEPTION 'Client limit reached. Review your therapist plan before connecting another client.' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enforce_active_client_capacity() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER enforce_active_client_capacity BEFORE INSERT OR UPDATE ON public.therapist_clients FOR EACH ROW EXECUTE FUNCTION public.enforce_active_client_capacity();