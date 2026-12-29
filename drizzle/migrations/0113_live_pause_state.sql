CREATE TABLE public.app_pause_state (key text PRIMARY KEY CHECK (key IN ('pause_find_therapist','pause_circles','pause_organisations','pause_programme','pause_library')), enabled boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.app_pause_state TO anon, authenticated;
GRANT ALL ON public.app_pause_state TO service_role;
ALTER TABLE public.app_pause_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can read pause status" ON public.app_pause_state FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.app_pause_state(key,enabled) SELECT key,enabled FROM public.feature_flags WHERE key IN ('pause_find_therapist','pause_circles','pause_organisations','pause_programme','pause_library');
CREATE FUNCTION public.sync_app_pause_state() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$ BEGIN
IF TG_OP <> 'INSERT' AND OLD.key IN ('pause_find_therapist','pause_circles','pause_organisations','pause_programme','pause_library') THEN
IF TG_OP = 'DELETE' OR OLD.key IS DISTINCT FROM NEW.key THEN UPDATE public.app_pause_state SET enabled=false WHERE key=OLD.key AND enabled=true; END IF;
END IF;
IF TG_OP <> 'DELETE' AND NEW.key IN ('pause_find_therapist','pause_circles','pause_organisations','pause_programme','pause_library') THEN
INSERT INTO public.app_pause_state(key,enabled) VALUES(NEW.key,NEW.enabled) ON CONFLICT(key) DO UPDATE SET enabled=EXCLUDED.enabled WHERE app_pause_state.enabled IS DISTINCT FROM EXCLUDED.enabled;
END IF;
RETURN NULL; END $$;
REVOKE ALL ON FUNCTION public.sync_app_pause_state() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER sync_app_pause_state AFTER INSERT OR UPDATE OR DELETE ON public.feature_flags FOR EACH ROW EXECUTE FUNCTION public.sync_app_pause_state();
ALTER PUBLICATION supabase_realtime ADD TABLE public.app_pause_state;