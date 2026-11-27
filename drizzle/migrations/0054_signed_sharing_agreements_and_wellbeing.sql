CREATE TABLE public.client_sharing_agreements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 therapist_email text NOT NULL, signed_name text NOT NULL CHECK (length(trim(signed_name)) BETWEEN 2 AND 100),
 agreement_version text NOT NULL CHECK (agreement_version = '2026-11-27.v1'),
 signed_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
 scope jsonb NOT NULL DEFAULT '{"full_history":true,"future_entries":true,"ai_conversations":false}'::jsonb
);
GRANT SELECT ON public.client_sharing_agreements TO authenticated;
GRANT ALL ON public.client_sharing_agreements TO service_role;
ALTER TABLE public.client_sharing_agreements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clients read own agreements" ON public.client_sharing_agreements FOR SELECT TO authenticated USING (client_user_id=(select auth.uid()));
CREATE INDEX client_sharing_agreements_owner_idx ON public.client_sharing_agreements(client_user_id,signed_at DESC);
ALTER TABLE public.client_therapist_invites ADD COLUMN sharing_agreement_id uuid REFERENCES public.client_sharing_agreements(id);
CREATE INDEX client_invites_agreement_idx ON public.client_therapist_invites(sharing_agreement_id);
CREATE OR REPLACE FUNCTION public.create_signed_therapist_invite(p_email text,p_name text,p_note text,p_signature text,p_version text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); a uuid; i public.client_therapist_invites%ROWTYPE;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
 IF p_version IS DISTINCT FROM '2026-11-27.v1' OR length(trim(p_signature)) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'agreement_required'; END IF;
 IF p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR length(p_email)>200 OR length(coalesce(p_name,''))>80 OR length(coalesce(p_note,''))>300 THEN RAISE EXCEPTION 'invalid_input'; END IF;
 IF EXISTS (SELECT 1 FROM client_therapist_invites WHERE client_user_id=u AND therapist_email=lower(trim(p_email)) AND status IN ('sent','awaiting_approval')) THEN RAISE EXCEPTION 'already_invited'; END IF;
 INSERT INTO client_sharing_agreements(client_user_id,therapist_email,signed_name,agreement_version) VALUES(u,lower(trim(p_email)),trim(p_signature),p_version) RETURNING id INTO a;
 INSERT INTO client_therapist_invites(client_user_id,therapist_email,therapist_name,note,status,sharing_agreement_id) VALUES(u,lower(trim(p_email)),nullif(trim(p_name),''),nullif(trim(p_note),''),'sent',a) RETURNING * INTO i;
 RETURN jsonb_build_object('id',i.id,'token',i.token);
END $$;
REVOKE ALL ON FUNCTION public.create_signed_therapist_invite(text,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_signed_therapist_invite(text,text,text,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.validate_invite_sharing_agreement() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' OR (NEW.status IN ('accepted','awaiting_approval') AND NEW.status IS DISTINCT FROM OLD.status) THEN
  IF NOT EXISTS (SELECT 1 FROM client_sharing_agreements a WHERE a.id=NEW.sharing_agreement_id AND a.client_user_id=NEW.client_user_id AND a.therapist_email=NEW.therapist_email AND a.revoked_at IS NULL) THEN RAISE EXCEPTION 'agreement_required'; END IF;
 END IF;
 IF TG_OP='UPDATE' AND (NEW.client_user_id IS DISTINCT FROM OLD.client_user_id OR NEW.therapist_email IS DISTINCT FROM OLD.therapist_email OR NEW.sharing_agreement_id IS DISTINCT FROM OLD.sharing_agreement_id OR NEW.token IS DISTINCT FROM OLD.token) THEN RAISE EXCEPTION 'invite_identity_immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_invite_sharing_agreement BEFORE INSERT OR UPDATE ON public.client_therapist_invites FOR EACH ROW EXECUTE FUNCTION public.validate_invite_sharing_agreement();
CREATE OR REPLACE FUNCTION public.revoke_client_sharing_agreement(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c uuid:=auth.uid();
BEGIN
 UPDATE client_sharing_agreements SET revoked_at=now() WHERE id=p_id AND client_user_id=c AND revoked_at IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'agreement_not_found'; END IF;
 UPDATE therapist_clients tc SET status='ended' FROM client_therapist_invites i WHERE i.sharing_agreement_id=p_id AND tc.client_user_id=c AND tc.therapist_user_id=i.accepted_by_user_id AND tc.status='active';
 UPDATE client_therapist_invites SET status='cancelled' WHERE sharing_agreement_id=p_id AND client_user_id=c AND status IN ('sent','awaiting_approval');
 IF NOT EXISTS(SELECT 1 FROM client_sharing_agreements WHERE client_user_id=c AND revoked_at IS NULL) THEN UPDATE user_preferences SET share_everything_with_therapist=false WHERE user_id=c; END IF;
END $$;
REVOKE ALL ON FUNCTION public.revoke_client_sharing_agreement(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.revoke_client_sharing_agreement(uuid) TO authenticated;
ALTER TABLE public.check_ins ADD COLUMN wellbeing_inputs jsonb;
CREATE OR REPLACE FUNCTION public.calculate_self_reported_wellbeing(p jsonb) RETURNS integer LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE k text; v numeric; result numeric:=0; w numeric;
BEGIN
 IF p IS NULL OR jsonb_typeof(p)!='object' THEN RETURN NULL; END IF;
 FOREACH k IN ARRAY ARRAY['emotional','stress','sleep','functioning','coping'] LOOP
  IF NOT p ? k OR jsonb_typeof(p->k)!='number' THEN RETURN NULL; END IF;
  v:=(p->>k)::numeric; IF v<0 OR v>10 THEN RETURN NULL; END IF;
  w:=CASE k WHEN 'emotional' THEN 0.30 WHEN 'stress' THEN 0.25 WHEN 'sleep' THEN 0.20 WHEN 'functioning' THEN 0.15 ELSE 0.10 END;
  result:=result+(CASE WHEN k='stress' THEN 10-v ELSE v END)*10*w;
 END LOOP;
 RETURN round(result)::integer;
END $$;
ALTER TABLE public.check_ins ADD COLUMN wellbeing_score integer GENERATED ALWAYS AS (public.calculate_self_reported_wellbeing(wellbeing_inputs)) STORED;
ALTER TABLE public.check_ins ADD CONSTRAINT valid_wellbeing_inputs CHECK (wellbeing_inputs IS NULL OR (jsonb_typeof(wellbeing_inputs)='object' AND wellbeing_inputs <@ '{"emotional":null,"stress":null,"sleep":null,"functioning":null,"coping":null}'::jsonb) OR jsonb_typeof(wellbeing_inputs)='object');
COMMENT ON COLUMN public.check_ins.wellbeing_inputs IS 'Canonical optional user-rated 0-10 dimensions, never inferred from legacy mood, energy or AI. Missing dimensions keep the overall score unavailable.';
CREATE TABLE public.session_agenda_items(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), therapist_client_id uuid NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
 author_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 text text NOT NULL CHECK(length(trim(text)) BETWEEN 1 AND 200), source text NOT NULL DEFAULT 'manual',
 discussed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.session_agenda_items TO authenticated;
GRANT ALL ON public.session_agenda_items TO service_role;
ALTER TABLE public.session_agenda_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX session_agenda_connection_idx ON public.session_agenda_items(therapist_client_id,created_at DESC);
CREATE INDEX session_agenda_author_idx ON public.session_agenda_items(author_user_id);
CREATE POLICY "Participants read agenda" ON public.session_agenda_items FOR SELECT TO authenticated USING(therapist_client_id IN (SELECT id FROM therapist_clients WHERE status='active' AND (client_user_id=(select auth.uid()) OR therapist_user_id=(select auth.uid()))));
CREATE POLICY "Participants add own topics" ON public.session_agenda_items FOR INSERT TO authenticated WITH CHECK(author_user_id=(select auth.uid()) AND therapist_client_id IN (SELECT id FROM therapist_clients WHERE status='active' AND (client_user_id=(select auth.uid()) OR therapist_user_id=(select auth.uid()))));
CREATE POLICY "Participants update agenda" ON public.session_agenda_items FOR UPDATE TO authenticated USING(therapist_client_id IN (SELECT id FROM therapist_clients WHERE status='active' AND (client_user_id=(select auth.uid()) OR therapist_user_id=(select auth.uid())))) WITH CHECK(therapist_client_id IN (SELECT id FROM therapist_clients WHERE status='active' AND (client_user_id=(select auth.uid()) OR therapist_user_id=(select auth.uid()))));
CREATE POLICY "Authors remove own topics" ON public.session_agenda_items FOR DELETE TO authenticated USING(author_user_id=(select auth.uid()) AND therapist_client_id IN (SELECT id FROM therapist_clients WHERE status='active' AND (client_user_id=(select auth.uid()) OR therapist_user_id=(select auth.uid()))));
CREATE OR REPLACE FUNCTION public.immutable_agenda_identity() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NEW.therapist_client_id IS DISTINCT FROM OLD.therapist_client_id OR NEW.author_user_id IS DISTINCT FROM OLD.author_user_id THEN RAISE EXCEPTION 'agenda_identity_immutable'; END IF; RETURN NEW; END $$;
CREATE TRIGGER immutable_agenda_identity BEFORE UPDATE ON public.session_agenda_items FOR EACH ROW EXECUTE FUNCTION public.immutable_agenda_identity();