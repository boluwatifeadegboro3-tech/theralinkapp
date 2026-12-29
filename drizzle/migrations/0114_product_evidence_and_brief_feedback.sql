CREATE TABLE public.brief_feedback (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), therapist_id uuid NOT NULL, client_id uuid NOT NULL,
 brief_key text NOT NULL CHECK(length(brief_key) BETWEEN 1 AND 100),
 answer text NOT NULL CHECK(answer IN ('useful','saved_time','missed_something')), created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(therapist_id,client_id,brief_key)
);
GRANT SELECT ON public.brief_feedback TO authenticated;
GRANT ALL ON public.brief_feedback TO service_role;
ALTER TABLE public.brief_feedback ENABLE ROW LEVEL SECURITY;
CREATE INDEX brief_feedback_client_idx ON public.brief_feedback(client_id);
CREATE INDEX brief_feedback_created_idx ON public.brief_feedback(created_at);
CREATE POLICY "Therapists read their brief answers" ON public.brief_feedback FOR SELECT TO authenticated USING(therapist_id=auth.uid() AND public.account_in_good_standing());
CREATE FUNCTION public.save_brief_feedback(p_client_id uuid,p_brief_key text,p_answer text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.account_in_good_standing() OR NOT public.session_meets_two_step() OR NOT EXISTS(SELECT 1 FROM public.therapist_clients WHERE therapist_user_id=auth.uid() AND client_user_id=p_client_id AND status='active') THEN RAISE EXCEPTION 'Not allowed' USING ERRCODE='42501'; END IF;
 INSERT INTO public.brief_feedback(therapist_id,client_id,brief_key,answer) VALUES(auth.uid(),p_client_id,p_brief_key,p_answer)
 ON CONFLICT(therapist_id,client_id,brief_key) DO UPDATE SET answer=EXCLUDED.answer;
END; $$;
REVOKE ALL ON FUNCTION public.save_brief_feedback(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_brief_feedback(uuid,text,text) TO authenticated;

-- Only explicit, mirrored product answers; no clinical writing enters this view.
CREATE VIEW public.product_helpfulness WITH(security_invoker=true) AS
SELECT id,user_id,feedback_type,created_at,
 regexp_replace(message,' — Did this help\? (yes|somewhat|no|better|same|worse)$','') AS feature,
 substring(message FROM ' — Did this help\? (yes|somewhat|no|better|same|worse)$') AS answer
FROM public.user_feedback WHERE feedback_type IN ('programme_helpful','tool_helpful','moment_helpful','checkin_helpful','action_helpful','weekly_helpful') AND message ~ ' — Did this help\? (yes|somewhat|no|better|same|worse)$';
GRANT SELECT ON public.product_helpfulness TO authenticated,service_role;
CREATE FUNCTION public.admin_helpfulness_ranking() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR NOT public.account_in_good_standing() OR NOT public.session_meets_two_step() THEN RAISE EXCEPTION 'Admins only' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.rate DESC,x.answers DESC,x.feature),'[]') INTO result FROM (
 SELECT feature,count(*) AS answers,count(DISTINCT user_id) AS people,count(*) FILTER(WHERE answer IN ('yes','better')) AS helped,
 count(*) FILTER(WHERE answer IN ('somewhat','same')) AS partly,count(*) FILTER(WHERE answer IN ('no','worse')) AS not_helped,
 round(100.0*count(*) FILTER(WHERE answer IN ('yes','better'))/count(*),1) AS rate
 FROM public.product_helpfulness WHERE created_at>=now()-interval '30 days' AND NOT public.has_role(user_id,'admin') GROUP BY feature
 ) x;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.admin_helpfulness_ranking() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_helpfulness_ranking() TO authenticated;

ALTER TABLE public.session_requests ADD COLUMN responded_at timestamptz;
CREATE FUNCTION public.stamp_request_response() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF OLD.status IN ('pending','new') AND NEW.status IN ('accepted','confirmed','declined') THEN NEW.responded_at:=now(); ELSE NEW.responded_at:=OLD.responded_at; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER stamp_response_time BEFORE UPDATE ON public.session_requests FOR EACH ROW EXECUTE FUNCTION public.stamp_request_response();
CREATE TRIGGER stamp_response_time BEFORE UPDATE ON public.client_requests FOR EACH ROW EXECUTE FUNCTION public.stamp_request_response();
CREATE TRIGGER stamp_response_time BEFORE UPDATE ON public.public_session_requests FOR EACH ROW EXECUTE FUNCTION public.stamp_request_response();

CREATE FUNCTION public.therapist_waiting_summary() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT public.account_in_good_standing() OR NOT public.session_meets_two_step() THEN RAISE EXCEPTION 'Not allowed' USING ERRCODE='42501'; END IF;
 WITH waiting AS (
 SELECT created_at FROM public.client_requests WHERE therapist_user_id=auth.uid() AND status='pending' AND expires_at>now()
 UNION ALL SELECT created_at FROM public.public_session_requests WHERE therapist_user_id=auth.uid() AND status='new'
 UNION ALL SELECT r.created_at FROM public.session_requests r JOIN public.therapist_clients tc ON tc.id=r.therapist_client_id WHERE tc.therapist_user_id=auth.uid() AND tc.status='active' AND r.status='pending' AND r.proposed_time>now()
 ) SELECT jsonb_build_object('count',count(*),'overDay',count(*) FILTER(WHERE created_at<=now()-interval '1 day'),'oldest',min(created_at)) INTO result FROM waiting;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.therapist_waiting_summary() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.therapist_waiting_summary() TO authenticated;

CREATE FUNCTION public.admin_product_evidence() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') OR NOT public.account_in_good_standing() OR NOT public.session_meets_two_step() THEN RAISE EXCEPTION 'Admins only' USING ERRCODE='42501'; END IF;
 WITH cohort AS (
 SELECT p.id,p.created_at FROM public.profiles p WHERE p.created_at>=now()-interval '37 days' AND p.created_at<now()-interval '7 days'
 AND NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.id AND r.role IN ('admin','therapist','moderator'))
 ), activity AS (
 SELECT user_id,created_at FROM public.check_ins WHERE created_at>=now()-interval '37 days'
 UNION ALL SELECT user_id,created_at FROM public.user_tool_entries WHERE created_at>=now()-interval '37 days'
 ), replies AS (
 SELECT extract(epoch FROM responded_at-created_at)/3600 AS hours FROM public.client_requests WHERE responded_at>=now()-interval '30 days' AND responded_at>=created_at
 UNION ALL SELECT extract(epoch FROM responded_at-created_at)/3600 FROM public.public_session_requests WHERE responded_at>=now()-interval '30 days' AND responded_at>=created_at
 UNION ALL SELECT extract(epoch FROM responded_at-created_at)/3600 FROM public.session_requests WHERE responded_at>=now()-interval '30 days' AND responded_at>=created_at
 ), helpful AS (SELECT * FROM public.product_helpfulness WHERE created_at>=now()-interval '7 days' AND NOT public.has_role(user_id,'admin'))
 SELECT jsonb_build_object(
 'eligible', (SELECT count(*) FROM cohort),
 'returned',(SELECT count(*) FROM cohort c WHERE EXISTS(SELECT 1 FROM activity a WHERE a.user_id=c.id AND a.created_at>=c.created_at+interval '1 day' AND a.created_at<c.created_at+interval '7 days')),
 'answers',(SELECT count(*) FROM helpful),'helped',(SELECT count(*) FROM helpful WHERE answer IN ('yes','better')),
 'replyHours',(SELECT percentile_cont(0.5) WITHIN GROUP(ORDER BY hours) FROM replies),'replyCount',(SELECT count(*) FROM replies),
 'briefAnswers',(SELECT count(*) FROM public.brief_feedback WHERE created_at>=now()-interval '7 days' AND NOT public.has_role(therapist_id,'admin')),
 'briefUseful',(SELECT count(*) FROM public.brief_feedback WHERE created_at>=now()-interval '7 days' AND answer IN ('useful','saved_time') AND NOT public.has_role(therapist_id,'admin')),
 'briefSavedTime',(SELECT count(*) FROM public.brief_feedback WHERE created_at>=now()-interval '7 days' AND answer='saved_time' AND NOT public.has_role(therapist_id,'admin')),
 'errors',(SELECT count(*) FROM public.client_errors WHERE created_at>=now()-interval '1 day')
 ) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.admin_product_evidence() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_product_evidence() TO authenticated;
