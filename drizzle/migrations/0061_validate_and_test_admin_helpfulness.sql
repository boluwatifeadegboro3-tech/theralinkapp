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
  IF item->>'action_source' IS NULL OR item->>'action_source' NOT IN ('focus_recommendation','tool') OR item->>'checkin_id' IS NOT NULL THEN RETURN NULL; END IF;
  IF item->>'found_helpful' IS NULL THEN RETURN NULL; END IF;
  answer := CASE WHEN (item->>'found_helpful')::boolean THEN 'yes' ELSE 'no' END;
  feature := CASE WHEN item->>'action_source'='focus_recommendation' THEN 'Today''s Focus' ELSE 'Tool' END || coalesce(' / ' || (item->>'source_id'),'');
  path := CASE WHEN item->>'action_source'='focus_recommendation' THEN '/dashboard' ELSE '/tools' END; kind := 'action_helpful';
 WHEN 'weekly_feedback' THEN
  answer := item->>'response'; IF answer IS NULL OR answer NOT IN ('yes','somewhat','no') THEN RETURN NULL; END IF;
  feature := 'Weekly review'; path := '/progress'; kind := 'weekly_helpful';
 ELSE RETURN NULL;
 END CASE;
 RETURN jsonb_build_object('feedback_type',kind,'message',feature || ' — Did this help? ' || answer,'page_url',path);
END $$;
ALTER TABLE public.user_feedback ADD CONSTRAINT feedback_source_pair CHECK ((source_table IS NULL AND source_id IS NULL) OR (source_table IN ('module_feedback','check_ins','action_completions','weekly_feedback') AND source_id IS NOT NULL));
WITH cases(name, source, item, expected_type, expected_answer) AS (VALUES
 ('tool yes', 'module_feedback', '{"tool_type":"grounding","response":"yes"}'::jsonb, 'tool_helpful', 'yes'),
 ('tool somewhat', 'module_feedback', '{"tool_type":"grounding","response":"somewhat"}'::jsonb, 'tool_helpful', 'somewhat'),
 ('tool no', 'module_feedback', '{"tool_type":"grounding","response":"no"}'::jsonb, 'tool_helpful', 'no'),
 ('moment', 'check_ins', '{"moment_type":"self_doubt","helped_response":"better","free_text":"PRIVATE_WRITING"}'::jsonb, 'moment_helpful', 'better'),
 ('check-in', 'check_ins', '{"helped_response":"no","additional_notes":"PRIVATE_WRITING"}'::jsonb, 'checkin_helpful', 'no'),
 ('focus', 'action_completions', '{"action_source":"focus_recommendation","found_helpful":false,"response_text":"PRIVATE_WRITING","action_title":"PRIVATE_WRITING"}'::jsonb, 'action_helpful', 'no'),
 ('weekly', 'weekly_feedback', '{"response":"somewhat"}'::jsonb, 'weekly_helpful', 'somewhat')
), payloads AS (SELECT *, public.app_helpfulness_payload(source,item) payload FROM cases)
SELECT name, 1 / CASE WHEN payload->>'feedback_type'=expected_type AND payload->>'message' LIKE '% — Did this help? ' || expected_answer AND payload::text NOT LIKE '%PRIVATE_WRITING%' THEN 1 ELSE 0 END AS passed FROM payloads
UNION ALL SELECT 'unanswered ratings excluded', 1 / CASE WHEN public.app_helpfulness_payload('check_ins','{}') IS NULL THEN 1 ELSE 0 END
UNION ALL SELECT 'inferred skill outcome excluded', 1 / CASE WHEN public.app_helpfulness_payload('action_completions','{"action_source":"skill","found_helpful":true}') IS NULL THEN 1 ELSE 0 END
UNION ALL SELECT 'duplicate course action excluded', 1 / CASE WHEN public.app_helpfulness_payload('action_completions','{"action_source":"track_module","found_helpful":true}') IS NULL THEN 1 ELSE 0 END
UNION ALL SELECT 'unrecognised table excluded', 1 / CASE WHEN public.app_helpfulness_payload('chat_messages','{"response":"yes"}') IS NULL THEN 1 ELSE 0 END;