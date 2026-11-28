CREATE OR REPLACE FUNCTION public.collect_app_helpfulness() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE payload jsonb; item jsonb;
BEGIN
 item := to_jsonb(NEW);
 payload := public.app_helpfulness_payload(TG_TABLE_NAME,item);
 IF payload IS NULL THEN RETURN NEW; END IF;
 INSERT INTO public.user_feedback(user_id,feedback_type,message,page_url,source_table,source_id,created_at)
 VALUES(NEW.user_id,payload->>'feedback_type',payload->>'message',payload->>'page_url',TG_TABLE_NAME,NEW.id,coalesce((item->>'created_at')::timestamptz,(item->>'completed_at')::timestamptz,now()))
 ON CONFLICT(source_table,source_id) WHERE source_table IS NOT NULL AND source_id IS NOT NULL
 DO UPDATE SET message=EXCLUDED.message,feedback_type=EXCLUDED.feedback_type,page_url=EXCLUDED.page_url;
 RETURN NEW;
END $$;