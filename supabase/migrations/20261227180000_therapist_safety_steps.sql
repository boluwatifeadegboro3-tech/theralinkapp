-- Safety and safeguarding steps for therapists.
--
-- * Records are private to the therapist: not the client, not admins.
-- * A finished record cannot be changed or removed, only added to.
-- * Everything stays OFF until the "therapist_safety_steps" switch is turned on
--   in the admin console, after a clinician has approved it. Until then only an
--   admin's own therapist account can open it, to show it to the clinician.
--
-- Safe to run more than once.

INSERT INTO public.feature_flags (key, name, description, enabled)
VALUES ('therapist_safety_steps', 'Safety steps for therapists',
        'Safety conversation, safeguarding and safety plan. Turn on only after a clinician has approved them.', false)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.safety_steps_on()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.feature_flags WHERE key = 'therapist_safety_steps' AND enabled)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );
$$;
REVOKE ALL ON FUNCTION public.safety_steps_on() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.safety_steps_on() TO authenticated;

CREATE TABLE IF NOT EXISTS public.therapist_safety_records (
  id uuid PRIMARY KEY,
  therapist_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Kept when the connection goes: a safeguarding record must outlive it.
  therapist_client_id uuid REFERENCES public.therapist_clients(id) ON DELETE SET NULL,
  client_label text NOT NULL DEFAULT '' CHECK (length(client_label) <= 200),
  kind text NOT NULL CHECK (kind IN ('conversation', 'safeguarding', 'danger')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(content) = 'object' AND octet_length(content::text) <= 60000),
  review_on date,
  review_reminded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  saved_at timestamptz
);
CREATE INDEX IF NOT EXISTS therapist_safety_records_owner_idx ON public.therapist_safety_records (therapist_user_id, therapist_client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS therapist_safety_records_client_idx ON public.therapist_safety_records (therapist_client_id);
CREATE INDEX IF NOT EXISTS therapist_safety_records_review_idx ON public.therapist_safety_records (review_on) WHERE review_reminded_at IS NULL AND saved_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.therapist_safety_record_additions (
  id uuid PRIMARY KEY,
  record_id uuid NOT NULL REFERENCES public.therapist_safety_records(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 8000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS therapist_safety_record_additions_record_idx ON public.therapist_safety_record_additions (record_id, created_at);

ALTER TABLE public.therapist_safety_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.therapist_safety_record_additions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.therapist_safety_records, public.therapist_safety_record_additions FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.therapist_safety_records, public.therapist_safety_record_additions TO authenticated;
GRANT ALL ON public.therapist_safety_records, public.therapist_safety_record_additions TO service_role;

DROP POLICY IF EXISTS "Only the therapist reads safety records" ON public.therapist_safety_records;
CREATE POLICY "Only the therapist reads safety records" ON public.therapist_safety_records
  FOR SELECT TO authenticated USING (therapist_user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Only the therapist reads safety record additions" ON public.therapist_safety_record_additions;
CREATE POLICY "Only the therapist reads safety record additions" ON public.therapist_safety_record_additions
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.therapist_safety_records r
    WHERE r.id = record_id AND r.therapist_user_id = (SELECT auth.uid())));

-- A finished record stays as it was written, whoever asks.
CREATE OR REPLACE FUNCTION public.keep_saved_safety_record()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $$
BEGIN
  IF OLD.saved_at IS NOT NULL AND (
       NEW.id, NEW.therapist_user_id, NEW.client_label, NEW.kind, NEW.content, NEW.review_on, NEW.created_at, NEW.saved_at)
     IS DISTINCT FROM (
       OLD.id, OLD.therapist_user_id, OLD.client_label, OLD.kind, OLD.content, OLD.review_on, OLD.created_at, OLD.saved_at) THEN
    RAISE EXCEPTION 'A saved safety record cannot be changed' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_keep_saved_safety_record ON public.therapist_safety_records;
CREATE TRIGGER trg_keep_saved_safety_record BEFORE UPDATE ON public.therapist_safety_records
  FOR EACH ROW EXECUTE FUNCTION public.keep_saved_safety_record();

-- Writes a draft, or finishes it. The app makes the id, so a repeated request
-- never makes a second record.
CREATE OR REPLACE FUNCTION public.save_safety_record(
  p_id uuid, p_therapist_client_id uuid, p_kind text, p_content jsonb, p_client_label text,
  p_review_on date DEFAULT NULL, p_finish boolean DEFAULT false)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_owner uuid;
  v_saved timestamptz;
BEGIN
  IF NOT public.safety_steps_on() THEN
    RAISE EXCEPTION 'Safety steps are not on yet' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.therapist_clients tc
                 WHERE tc.id = p_therapist_client_id AND tc.therapist_user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not your client' USING ERRCODE = '42501';
  END IF;

  SELECT therapist_user_id, saved_at INTO v_owner, v_saved
  FROM public.therapist_safety_records WHERE id = p_id FOR UPDATE;
  IF v_owner IS NOT NULL AND v_owner <> auth.uid() THEN
    RAISE EXCEPTION 'Not your record' USING ERRCODE = '42501';
  END IF;
  -- The answer to an earlier "finish" was lost on the way: it is saved already.
  IF v_saved IS NOT NULL THEN
    IF p_finish AND EXISTS (SELECT 1 FROM public.therapist_safety_records WHERE id = p_id AND content = p_content) THEN
      RETURN v_saved;
    END IF;
    RAISE EXCEPTION 'A saved safety record cannot be changed' USING ERRCODE = '42501';
  END IF;

  v_saved := CASE WHEN p_finish THEN now() END;
  INSERT INTO public.therapist_safety_records AS r
    (id, therapist_user_id, therapist_client_id, client_label, kind, content, review_on, saved_at)
  VALUES (p_id, auth.uid(), p_therapist_client_id, left(COALESCE(p_client_label, ''), 200), p_kind, p_content, p_review_on, v_saved)
  ON CONFLICT (id) DO UPDATE
    SET content = EXCLUDED.content, review_on = EXCLUDED.review_on, client_label = EXCLUDED.client_label,
        saved_at = EXCLUDED.saved_at, updated_at = now()
    WHERE r.therapist_user_id = auth.uid() AND r.kind = EXCLUDED.kind
      AND r.therapist_client_id = EXCLUDED.therapist_client_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not your record' USING ERRCODE = '42501'; END IF;
  RETURN v_saved;
END;
$$;

CREATE OR REPLACE FUNCTION public.add_to_safety_record(p_id uuid, p_record_id uuid, p_body text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.therapist_safety_records
                 WHERE id = p_record_id AND therapist_user_id = auth.uid() AND saved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Not your record' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.therapist_safety_record_additions (id, record_id, body)
  VALUES (p_id, p_record_id, btrim(p_body)) ON CONFLICT (id) DO NOTHING;
END;
$$;

-- Only something that was never finished can be removed.
CREATE OR REPLACE FUNCTION public.delete_safety_draft(p_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $$
  DELETE FROM public.therapist_safety_records
  WHERE id = p_id AND therapist_user_id = auth.uid() AND saved_at IS NULL;
$$;

REVOKE ALL ON FUNCTION public.save_safety_record(uuid, uuid, text, jsonb, text, date, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.add_to_safety_record(uuid, uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_safety_draft(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_safety_record(uuid, uuid, text, jsonb, text, date, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_to_safety_record(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_safety_draft(uuid) TO authenticated;

-- An imported client who joins an existing connection loses the imported row:
-- their records move to the connection that stays.
CREATE OR REPLACE FUNCTION public.move_safety_records_with_client()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.therapist_safety_records r SET therapist_client_id = tc.id
  FROM public.therapist_clients tc
  WHERE r.therapist_client_id = OLD.id AND OLD.external_client_id IS NOT NULL
    AND tc.therapist_user_id = OLD.therapist_user_id AND tc.client_user_id = auth.uid()
    AND tc.status = 'active' AND tc.id <> OLD.id;
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.move_safety_records_with_client() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_move_safety_records_with_client ON public.therapist_clients;
CREATE TRIGGER trg_move_safety_records_with_client BEFORE DELETE ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.move_safety_records_with_client();

-- "Look at this again on": one reminder, on the day. It never names the client,
-- because it can show on a locked phone. Dates missed by more than three days
-- are left alone, so a paused timer never sends old news.
CREATE OR REPLACE FUNCTION public.notify_safety_reviews()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  r record;
  v_count integer := 0;
BEGIN
  FOR r IN
    SELECT s.id, s.therapist_user_id, COALESCE(tc.client_user_id, tc.external_client_id) AS client_id
    FROM public.therapist_safety_records s
    JOIN public.therapist_clients tc ON tc.id = s.therapist_client_id AND tc.status = 'active'
    WHERE s.saved_at IS NOT NULL AND s.review_reminded_at IS NULL
      AND s.review_on BETWEEN current_date - 3 AND current_date
    FOR UPDATE OF s SKIP LOCKED
  LOOP
    PERFORM public._create_notification(
      r.therapist_user_id, 'session_safety_review', 'Look at a safety conversation again',
      'You planned to come back to it today.',
      '/therapist?tab=workspace&client=' || r.client_id || '&wtab=safety', '{}'::jsonb);
    UPDATE public.therapist_safety_records SET review_reminded_at = now() WHERE id = r.id;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_safety_reviews() FROM PUBLIC, anon, authenticated;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('safety-review-reminder-daily')
    WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'safety-review-reminder-daily');
    PERFORM cron.schedule('safety-review-reminder-daily', '23 7 * * *', 'SELECT public.notify_safety_reviews();');
  END IF;
END $$;

-- The plan made together: one more part, and the client may change it too.
ALTER TABLE public.therapist_coping_plans ADD COLUMN IF NOT EXISTS safer_space text;

CREATE OR REPLACE FUNCTION public.update_my_safety_plan(p_therapist_user_id uuid, p_changes jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_keys text[] := ARRAY['warning_signs', 'coping_steps', 'calming_places', 'people_to_contact',
                         'reasons_to_keep_going', 'professional_contacts', 'safer_space'];
BEGIN
  IF NOT public.safety_steps_on() THEN
    RAISE EXCEPTION 'Safety steps are not on yet' USING ERRCODE = '42501';
  END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object'
     OR EXISTS (SELECT 1 FROM jsonb_each(p_changes) e
                WHERE NOT e.key = ANY (v_keys) OR jsonb_typeof(e.value) NOT IN ('string', 'null')
                   OR length(e.value #>> '{}') > 2000) THEN
    RAISE EXCEPTION 'Unknown part of the plan' USING ERRCODE = '22023';
  END IF;

  UPDATE public.therapist_coping_plans p SET
    warning_signs = CASE WHEN p_changes ? 'warning_signs' THEN NULLIF(btrim(p_changes ->> 'warning_signs'), '') ELSE p.warning_signs END,
    coping_steps = CASE WHEN p_changes ? 'coping_steps' THEN NULLIF(btrim(p_changes ->> 'coping_steps'), '') ELSE p.coping_steps END,
    calming_places = CASE WHEN p_changes ? 'calming_places' THEN NULLIF(btrim(p_changes ->> 'calming_places'), '') ELSE p.calming_places END,
    people_to_contact = CASE WHEN p_changes ? 'people_to_contact' THEN NULLIF(btrim(p_changes ->> 'people_to_contact'), '') ELSE p.people_to_contact END,
    reasons_to_keep_going = CASE WHEN p_changes ? 'reasons_to_keep_going' THEN NULLIF(btrim(p_changes ->> 'reasons_to_keep_going'), '') ELSE p.reasons_to_keep_going END,
    professional_contacts = CASE WHEN p_changes ? 'professional_contacts' THEN NULLIF(btrim(p_changes ->> 'professional_contacts'), '') ELSE p.professional_contacts END,
    safer_space = CASE WHEN p_changes ? 'safer_space' THEN NULLIF(btrim(p_changes ->> 'safer_space'), '') ELSE p.safer_space END
  WHERE p.client_user_id = auth.uid() AND p.therapist_user_id = p_therapist_user_id
    AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                WHERE tc.therapist_user_id = p_therapist_user_id AND tc.client_user_id = auth.uid() AND tc.status = 'active');
  IF NOT FOUND THEN RAISE EXCEPTION 'No plan to change' USING ERRCODE = '42501'; END IF;

  -- Tell the therapist, at most once a day.
  IF NOT EXISTS (SELECT 1 FROM public.notifications n
                 WHERE n.user_id = p_therapist_user_id AND n.kind = 'client_safety_plan_changed'
                   AND n.route LIKE '%client=' || auth.uid() || '%' AND n.created_at > now() - interval '1 day') THEN
    PERFORM public._create_notification(
      p_therapist_user_id, 'client_safety_plan_changed', 'A client changed their safety plan', 'Open it to see what is new.',
      '/therapist?tab=workspace&client=' || auth.uid() || '&wtab=safety', '{}'::jsonb);
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.update_my_safety_plan(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_my_safety_plan(uuid, jsonb) TO authenticated;
