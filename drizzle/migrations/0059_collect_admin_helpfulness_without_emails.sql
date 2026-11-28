ALTER TABLE public.user_feedback ADD COLUMN IF NOT EXISTS source_table text, ADD COLUMN IF NOT EXISTS source_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS user_feedback_source_unique ON public.user_feedback(source_table, source_id) WHERE source_table IS NOT NULL AND source_id IS NOT NULL;
CREATE OR REPLACE FUNCTION public.guard_feedback_source() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NOT NULL AND pg_trigger_depth() <= 1 AND (NEW.source_table IS NOT NULL OR NEW.source_id IS NOT NULL) THEN RAISE EXCEPTION 'Feedback source references are server managed'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_feedback_source BEFORE INSERT ON public.user_feedback FOR EACH ROW EXECUTE FUNCTION public.guard_feedback_source();
CREATE OR REPLACE FUNCTION public.admin_alert_feedback() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN RETURN NEW; END $$;
COMMENT ON FUNCTION public.admin_alert_feedback() IS 'Feedback is reviewed in the Admin Console only; no email or notification fan-out.';
CREATE OR REPLACE FUNCTION public.app_helpfulness_payload(source_name text, item jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE answer text; feature text; path text; kind text; lesson_title text; course_name text;
BEGIN
 CASE source_name
 WHEN 'module_feedback' THEN
  answer := item->>'response';
  IF answer IS NULL OR answer NOT IN ('yes','somewhat','no') THEN RETURN NULL; END IF;
  IF item->>'module_id' IS NOT NULL THEN
   SELECT m.title,t.name INTO lesson_title,course_name FROM public.modules m JOIN public.tracks t ON t.id=m.track_id WHERE m.id=(item->>'module_id')::uuid;
   feature := 'Programme: ' || coalesce(course_name,'Course') || ' / ' || coalesce(lesson_title,item->>'module_id');
   path := '/tracks?moduleId=' || (item->>'module_id'); kind := 'programme_helpful';
  ELSE
   feature := 'Toolkit: ' || replace(coalesce(item->>'tool_type','exercise'),'-',' ');
   path := '/tools?tool=' || coalesce(item->>'tool_type',''); kind := 'tool_helpful';
  END IF;
 WHEN 'check_ins' THEN
  answer := item->>'helped_response';
  IF answer IS NULL OR answer NOT IN ('yes','somewhat','no','better','same','worse') THEN RETURN NULL; END IF;
  IF item->>'moment_type' IS NOT NULL THEN
   feature := 'Moment: ' || replace(item->>'moment_type','_',' '); path := '/moments'; kind := 'moment_helpful';
  ELSE feature := 'Check-in follow-up'; path := '/check-in'; kind := 'checkin_helpful'; END IF;
 WHEN 'action_completions' THEN
  IF item->>'action_source' IN ('track_module','skill','moment') OR item->>'checkin_id' IS NOT NULL THEN RETURN NULL; END IF;
  IF item->>'found_helpful' IS NULL THEN RETURN NULL; END IF;
  answer := CASE WHEN (item->>'found_helpful')::boolean THEN 'yes' ELSE 'no' END;
  feature := CASE WHEN item->>'action_source'='focus_recommendation' THEN 'Today''s Focus' ELSE 'Tool' END || coalesce(' / ' || item->>'source_id','');
  path := CASE WHEN item->>'action_source'='focus_recommendation' THEN '/dashboard' ELSE '/tools' END; kind := 'action_helpful';
 WHEN 'weekly_feedback' THEN
  answer := item->>'response'; IF answer IS NULL THEN RETURN NULL; END IF;
  feature := 'Weekly review'; path := '/progress'; kind := 'weekly_helpful';
 ELSE RETURN NULL;
 END CASE;
 RETURN jsonb_build_object('feedback_type',kind,'message',feature || ' — Did this help? ' || answer,'page_url',path);
END $$;
REVOKE ALL ON FUNCTION public.app_helpfulness_payload(text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.app_helpfulness_payload(text,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.collect_app_helpfulness() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE payload jsonb;
BEGIN
 payload := public.app_helpfulness_payload(TG_TABLE_NAME,to_jsonb(NEW));
 IF payload IS NULL THEN RETURN NEW; END IF;
 INSERT INTO public.user_feedback(user_id,feedback_type,message,page_url,source_table,source_id,created_at)
 VALUES(NEW.user_id,payload->>'feedback_type',payload->>'message',payload->>'page_url',TG_TABLE_NAME,NEW.id,NEW.created_at)
 ON CONFLICT(source_table,source_id) WHERE source_table IS NOT NULL AND source_id IS NOT NULL
 DO UPDATE SET message=EXCLUDED.message,feedback_type=EXCLUDED.feedback_type,page_url=EXCLUDED.page_url;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.collect_app_helpfulness() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER collect_module_helpfulness AFTER INSERT OR UPDATE OF response ON public.module_feedback FOR EACH ROW EXECUTE FUNCTION public.collect_app_helpfulness();
CREATE TRIGGER collect_checkin_helpfulness AFTER INSERT OR UPDATE OF helped_response ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.collect_app_helpfulness();
CREATE TRIGGER collect_action_helpfulness AFTER INSERT OR UPDATE OF found_helpful ON public.action_completions FOR EACH ROW EXECUTE FUNCTION public.collect_app_helpfulness();
CREATE TRIGGER collect_weekly_helpfulness AFTER INSERT OR UPDATE OF response ON public.weekly_feedback FOR EACH ROW EXECUTE FUNCTION public.collect_app_helpfulness();
WITH sources AS (
 SELECT 'module_feedback' source_name,to_jsonb(m) item FROM public.module_feedback m
 UNION ALL SELECT 'check_ins',to_jsonb(c) FROM public.check_ins c WHERE helped_response IS NOT NULL
 UNION ALL SELECT 'action_completions',to_jsonb(a) FROM public.action_completions a WHERE found_helpful IS NOT NULL
 UNION ALL SELECT 'weekly_feedback',to_jsonb(w) FROM public.weekly_feedback w
), formatted AS (SELECT source_name,item,public.app_helpfulness_payload(source_name,item) payload FROM sources)
INSERT INTO public.user_feedback(user_id,feedback_type,message,page_url,source_table,source_id,created_at)
SELECT (item->>'user_id')::uuid,payload->>'feedback_type',payload->>'message',payload->>'page_url',source_name,(item->>'id')::uuid,(item->>'created_at')::timestamptz FROM formatted WHERE payload IS NOT NULL
ON CONFLICT(source_table,source_id) WHERE source_table IS NOT NULL AND source_id IS NOT NULL DO NOTHING;