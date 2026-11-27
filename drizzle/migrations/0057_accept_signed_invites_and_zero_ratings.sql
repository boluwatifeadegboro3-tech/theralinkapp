ALTER TABLE public.check_ins DROP CONSTRAINT check_ins_mood_int_check, DROP CONSTRAINT check_mood_int_range, DROP CONSTRAINT check_ins_stress_int_check, DROP CONSTRAINT check_stress_int_range, DROP CONSTRAINT check_ins_sleep_quality_range;
ALTER TABLE public.check_ins ADD CONSTRAINT check_ins_mood_int_check CHECK(mood_int IS NULL OR mood_int BETWEEN 0 AND 10), ADD CONSTRAINT check_ins_stress_int_check CHECK(stress_int IS NULL OR stress_int BETWEEN 0 AND 10), ADD CONSTRAINT check_ins_sleep_quality_range CHECK(sleep_quality_int IS NULL OR sleep_quality_int BETWEEN 0 AND 5);
CREATE OR REPLACE FUNCTION public.accept_client_therapist_invite(_token text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _uid uuid:=auth.uid(); _inv client_therapist_invites%ROWTYPE; _rel uuid;
BEGIN
 IF _uid IS NULL THEN RETURN jsonb_build_object('ok',false,'error','unauthenticated'); END IF;
 SELECT * INTO _inv FROM client_therapist_invites WHERE token=_token FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','not_found'); END IF;
 IF _inv.client_user_id=_uid THEN RETURN jsonb_build_object('ok',false,'error','own_invite'); END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_uid AND lower(email)=_inv.therapist_email AND email_confirmed_at IS NOT NULL) THEN RETURN jsonb_build_object('ok',false,'error','invited_email_required'); END IF;
 IF NOT EXISTS(SELECT 1 FROM client_sharing_agreements WHERE id=_inv.sharing_agreement_id AND client_user_id=_inv.client_user_id AND revoked_at IS NULL) THEN RETURN jsonb_build_object('ok',false,'error','agreement_required'); END IF;
 IF _inv.status='accepted' AND _inv.accepted_by_user_id=_uid THEN RETURN jsonb_build_object('ok',true,'already',true,'client_user_id',_inv.client_user_id); END IF;
 IF _inv.status NOT IN ('pending','sent','awaiting_approval') THEN RETURN jsonb_build_object('ok',false,'error',_inv.status); END IF;
 IF _inv.status='awaiting_approval' AND _inv.accepted_by_user_id IS DISTINCT FROM _uid THEN RETURN jsonb_build_object('ok',false,'error','accepted'); END IF;
 IF NOT is_verified_therapist(_uid) THEN
 UPDATE client_therapist_invites SET status='awaiting_approval',accepted_by_user_id=_uid WHERE id=_inv.id;
 RETURN jsonb_build_object('ok',false,'error','awaiting_approval');
 END IF;
 PERFORM ensure_own_profile();
 _rel:=_connect_client_invite(_inv.id,_uid);
 RETURN jsonb_build_object('ok',true,'client_user_id',_inv.client_user_id,'therapist_client_id',_rel);
END $$;