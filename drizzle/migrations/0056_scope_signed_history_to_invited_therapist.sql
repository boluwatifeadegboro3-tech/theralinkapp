CREATE OR REPLACE FUNCTION public.has_signed_client_history_consent(p_therapist uuid,p_client uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM client_therapist_invites i JOIN client_sharing_agreements a ON a.id=i.sharing_agreement_id JOIN therapist_clients tc ON tc.client_user_id=i.client_user_id AND tc.therapist_user_id=i.accepted_by_user_id WHERE i.client_user_id=p_client AND i.accepted_by_user_id=p_therapist AND i.status='accepted' AND a.revoked_at IS NULL AND tc.status='active');
$$;
REVOKE ALL ON FUNCTION public.has_signed_client_history_consent(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_signed_client_history_consent(uuid,uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public._connect_client_invite(_inv_id uuid,_uid uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _inv client_therapist_invites%ROWTYPE; _rel uuid; _name text; _signed timestamptz;
BEGIN
 SELECT * INTO _inv FROM client_therapist_invites WHERE id=_inv_id FOR UPDATE;
 IF NOT FOUND OR _inv.status NOT IN ('sent','pending','awaiting_approval') THEN RAISE EXCEPTION 'invite_not_available'; END IF;
 SELECT signed_at INTO _signed FROM client_sharing_agreements WHERE id=_inv.sharing_agreement_id AND client_user_id=_inv.client_user_id AND therapist_email=_inv.therapist_email AND revoked_at IS NULL;
 IF _signed IS NULL THEN RAISE EXCEPTION 'agreement_required'; END IF;
 IF NOT is_verified_therapist(_uid) THEN RAISE EXCEPTION 'therapist_approval_required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_uid AND lower(email)=_inv.therapist_email AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'invited_email_required'; END IF;
 INSERT INTO therapist_clients(therapist_user_id,client_user_id,status,connected_at,settings) VALUES(_uid,_inv.client_user_id,'active',now(),jsonb_build_object('invited_by_client',true,'client_share_consent_at',_signed,'sharing_agreement_id',_inv.sharing_agreement_id)) ON CONFLICT(therapist_user_id,client_user_id) DO UPDATE SET status='active',connected_at=now(),settings=coalesce(therapist_clients.settings,'{}'::jsonb)||EXCLUDED.settings RETURNING id INTO _rel;
 UPDATE client_therapist_invites SET status='accepted',accepted_at=now(),accepted_by_user_id=_uid WHERE id=_inv.id;
 SELECT coalesce(public_display_name,nickname,'Your therapist') INTO _name FROM profiles WHERE id=_uid;
 INSERT INTO notifications(user_id,kind,title,body,route,data) VALUES(_inv.client_user_id,'therapist_accepted_invite','Your therapist joined',coalesce(_name,'Your therapist')||' accepted your invitation on Theralink.','/my-therapist',jsonb_build_object('therapist_user_id',_uid,'therapist_client_id',_rel));
 INSERT INTO connection_history(client_user_id,therapist_user_id,initiator_role,event) VALUES(_inv.client_user_id,_uid,'client','client_invitation_accepted');
 RETURN _rel;
END $$;
CREATE OR REPLACE FUNCTION public.share_history_on_connection() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.settings ? 'sharing_agreement_id' THEN RETURN NEW; END IF;
 IF NEW.status='active' AND NEW.client_user_id IS NOT NULL AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'active') THEN
 UPDATE check_ins SET is_shared_with_therapist=true WHERE user_id=NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
 UPDATE user_tool_entries SET is_shared_with_therapist=true WHERE user_id=NEW.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
 END IF; RETURN NEW; END $$;
ALTER POLICY "Therapists can view connected client check-ins" ON public.check_ins TO authenticated USING(public.therapist_can_view_client((select auth.uid()),user_id) AND (is_shared_with_therapist OR public.has_signed_client_history_consent((select auth.uid()),user_id)));
ALTER POLICY "Therapists view shared client reflections" ON public.reflections TO authenticated USING(EXISTS(SELECT 1 FROM therapist_clients tc WHERE tc.client_user_id=reflections.user_id AND tc.therapist_user_id=(select auth.uid()) AND tc.status='active') AND (shared_with_therapist OR public.has_signed_client_history_consent((select auth.uid()),user_id)));
CREATE POLICY "Therapists read consented tool entries" ON public.user_tool_entries FOR SELECT TO authenticated USING(public.therapist_can_view_client((select auth.uid()),user_id) AND (is_shared_with_therapist OR public.has_signed_client_history_consent((select auth.uid()),user_id)));
DO $$ DECLARE f record; d text; BEGIN
 FOR f IN SELECT oid,proname FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname IN ('get_client_checkins_for_therapist','get_client_checkins_for_therapist_batch','get_client_checkins_since_last_session','get_client_tool_usage_for_therapist') LOOP
 d:=pg_get_functiondef(f.oid);
 d:=replace(d,'ci.is_shared_with_therapist = true','(ci.is_shared_with_therapist = true OR public.has_signed_client_history_consent(p_therapist_id,ci.user_id))');
 d:=replace(d,'ute.is_shared_with_therapist = true','(ute.is_shared_with_therapist = true OR public.has_signed_client_history_consent(p_therapist_id,ute.user_id))');
 EXECUTE d;
 END LOOP;
END $$;
ALTER POLICY "Clients can update their own therapist invites" ON public.client_therapist_invites WITH CHECK((select auth.uid())=client_user_id AND status='cancelled');