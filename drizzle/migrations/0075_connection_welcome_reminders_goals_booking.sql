-- 1. Welcome message as a normal message on connection
ALTER TABLE public.therapist_clients ADD COLUMN IF NOT EXISTS welcome_sent_at timestamptz;

CREATE OR REPLACE FUNCTION public.send_welcome_message_on_connection()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_msg text;
BEGIN
  IF NEW.status = 'active' AND NEW.client_user_id IS NOT NULL
     AND COALESCE(NEW.is_demo, false) = false
     AND NEW.welcome_sent_at IS NULL
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'active') THEN
    SELECT NULLIF(btrim(welcome_message), '') INTO v_msg FROM public.profiles WHERE id = NEW.therapist_user_id;
    IF v_msg IS NOT NULL THEN
      BEGIN
        INSERT INTO public.therapist_client_messages (therapist_client_id, sender_id, content)
        VALUES (NEW.id, NEW.therapist_user_id, left(v_msg, 2000));
        UPDATE public.therapist_clients SET welcome_sent_at = now() WHERE id = NEW.id;
      EXCEPTION WHEN OTHERS THEN
        NULL; -- a welcome that cannot be sent must never block the connection
      END;
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.send_welcome_message_on_connection() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_send_welcome_message_on_connection ON public.therapist_clients;
CREATE TRIGGER trg_send_welcome_message_on_connection
AFTER INSERT OR UPDATE OF status ON public.therapist_clients
FOR EACH ROW EXECUTE FUNCTION public.send_welcome_message_on_connection();

-- 2. Reminder before an exercise is due
ALTER TABLE public.therapist_assignments ADD COLUMN IF NOT EXISTS due_reminder_sent_at timestamptz;

CREATE OR REPLACE FUNCTION public.notify_assignments_due_soon()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r record; v_count integer := 0;
BEGIN
  FOR r IN
    SELECT a.id, a.client_id, a.title, a.due_date
    FROM public.therapist_assignments a
    WHERE a.status = 'assigned'
      AND a.due_date IS NOT NULL
      AND a.due_reminder_sent_at IS NULL
      AND a.due_date >= current_date AND a.due_date <= current_date + 1
      AND a.created_at < now() - interval '6 hours'
      AND EXISTS (SELECT 1 FROM public.therapist_clients tc
                  WHERE tc.therapist_user_id = a.therapist_id AND tc.client_user_id = a.client_id AND tc.status = 'active')
    FOR UPDATE OF a SKIP LOCKED
  LOOP
    PERFORM public._create_notification(
      r.client_id, 'therapist_shared_due',
      CASE WHEN r.due_date = current_date THEN 'Due today from your therapist' ELSE 'Due tomorrow from your therapist' END,
      left(COALESCE(r.title, 'Something your therapist shared'), 120),
      '/my-therapist?tab=exercises',
      jsonb_build_object('assignment_id', r.id, 'due_date', r.due_date));
    UPDATE public.therapist_assignments SET due_reminder_sent_at = now() WHERE id = r.id;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END $$;
REVOKE EXECUTE ON FUNCTION public.notify_assignments_due_soon() FROM public, anon, authenticated;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'assignment-due-reminder-daily';
SELECT cron.schedule('assignment-due-reminder-daily', '0 8 * * *', $cron$SELECT public.notify_assignments_due_soon();$cron$);

-- 3. Booked times are unavailable to other clients
CREATE OR REPLACE FUNCTION public.get_therapist_taken_times(_therapist_client_id uuid)
RETURNS TABLE (starts_at timestamptz, ends_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT s.scheduled_for, s.scheduled_for + make_interval(mins => COALESCE(s.duration_minutes, 50))
  FROM public.therapist_clients me
  JOIN public.therapist_clients tc ON tc.therapist_user_id = me.therapist_user_id
  JOIN public.therapist_client_video_sessions s ON s.therapist_client_id = tc.id
  WHERE me.id = _therapist_client_id
    AND me.client_user_id = auth.uid()
    AND me.status = 'active'
    AND s.status = 'scheduled'
    AND COALESCE(s.is_demo, false) = false
    AND s.scheduled_for > now() - interval '2 hours'
$$;
REVOKE EXECUTE ON FUNCTION public.get_therapist_taken_times(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_therapist_taken_times(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.reject_request_for_taken_time()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_therapist uuid;
BEGIN
  SELECT therapist_user_id INTO v_therapist FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF v_therapist IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.therapist_client_video_sessions s
    JOIN public.therapist_clients tc ON tc.id = s.therapist_client_id
    WHERE tc.therapist_user_id = v_therapist
      AND s.status = 'scheduled'
      AND COALESCE(s.is_demo, false) = false
      AND s.scheduled_for < NEW.proposed_time + interval '50 minutes'
      AND s.scheduled_for + make_interval(mins => COALESCE(s.duration_minutes, 50)) > NEW.proposed_time
  ) THEN
    RAISE EXCEPTION 'time_taken' USING ERRCODE = '23P01';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.reject_request_for_taken_time() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS trg_reject_request_for_taken_time ON public.session_requests;
CREATE TRIGGER trg_reject_request_for_taken_time
BEFORE INSERT ON public.session_requests
FOR EACH ROW EXECUTE FUNCTION public.reject_request_for_taken_time();

-- 4. Imported and manually added clients count toward the plan limit
CREATE OR REPLACE FUNCTION public.enforce_active_client_capacity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF NEW.status IS DISTINCT FROM 'active' OR (NEW.client_user_id IS NULL AND NEW.external_client_id IS NULL) OR NEW.is_demo IS TRUE THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' THEN
  -- A row that was already active for this therapist does not change the count.
  IF OLD.status='active' AND OLD.therapist_user_id=NEW.therapist_user_id AND OLD.is_demo IS NOT TRUE THEN RETURN NEW; END IF;
 END IF;
 PERFORM 1 FROM public.profiles WHERE id=NEW.therapist_user_id FOR UPDATE;
 IF NEW.client_user_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.therapist_clients WHERE therapist_user_id=NEW.therapist_user_id AND client_user_id=NEW.client_user_id AND status='active') THEN RETURN NEW; END IF;
 IF NOT public.therapist_has_client_capacity(NEW.therapist_user_id) THEN
  RAISE EXCEPTION 'Client limit reached. Review your therapist plan before connecting another client.' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.import_external_clients(_rows jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _uid uuid := auth.uid();
  _row jsonb;
  _name text; _email text; _phone text; _notes text;
  _ext_id uuid;
  _created int := 0; _skipped int := 0; _over int := 0;
  _created_clients jsonb := '[]'::jsonb;
BEGIN
  IF _uid IS NULL OR NOT (public.has_role(_uid,'therapist') OR public.has_role(_uid,'admin')) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(_rows) <> 'array' OR jsonb_array_length(_rows) > 500 THEN
    RAISE EXCEPTION 'too_many_rows';
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = _uid FOR UPDATE;
  FOR _row IN SELECT * FROM jsonb_array_elements(_rows) LOOP
    _name := left(btrim(coalesce(_row->>'name','')), 120);
    _email := nullif(lower(left(btrim(coalesce(_row->>'email','')), 254)), '');
    _phone := nullif(left(btrim(coalesce(_row->>'phone','')), 40), '');
    _notes := nullif(left(btrim(coalesce(_row->>'notes','')), 2000), '');
    IF _name = '' OR (_email IS NOT NULL AND _email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$') THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.external_clients e
      WHERE e.therapist_user_id = _uid
        AND ((_email IS NOT NULL AND lower(e.email) = _email)
          OR (_email IS NULL AND e.email IS NULL AND lower(e.display_name) = lower(_name)))
    ) THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    IF NOT public.therapist_has_client_capacity(_uid) THEN
      _over := _over + 1; CONTINUE;
    END IF;
    INSERT INTO public.external_clients (therapist_user_id, display_name, email, phone, notes)
    VALUES (_uid, _name, _email, _phone, _notes) RETURNING id INTO _ext_id;
    INSERT INTO public.therapist_clients (therapist_user_id, external_client_id, status, connected_at)
    VALUES (_uid, _ext_id, 'active', now());
    _created := _created + 1;
    _created_clients := _created_clients || jsonb_build_array(jsonb_build_object('externalClientId', _ext_id, 'name', _name, 'email', _email));
  END LOOP;
  RETURN jsonb_build_object('created', _created, 'skipped', _skipped, 'overLimit', _over, 'createdClients', _created_clients);
END $$;

-- 5. Trackable goals on a client's personal plan
CREATE TABLE public.therapist_plan_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  status text NOT NULL DEFAULT 'working' CHECK (status IN ('working','achieved','paused')),
  progress_note text CHECK (progress_note IS NULL OR char_length(progress_note) <= 500),
  target_date date,
  achieved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX therapist_plan_goals_pair_idx ON public.therapist_plan_goals (therapist_user_id, client_user_id, created_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_plan_goals TO authenticated;
GRANT ALL ON public.therapist_plan_goals TO service_role;
ALTER TABLE public.therapist_plan_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapist reads goals for connected client; client reads shared plan goals"
ON public.therapist_plan_goals FOR SELECT TO authenticated
USING (
  (therapist_user_id = (SELECT auth.uid()) AND EXISTS (
     SELECT 1 FROM public.therapist_clients tc
     WHERE tc.therapist_user_id = (SELECT auth.uid()) AND tc.client_user_id = therapist_plan_goals.client_user_id AND tc.status = 'active'))
  OR (client_user_id = (SELECT auth.uid()) AND EXISTS (
     SELECT 1 FROM public.therapist_treatment_plans p
     JOIN public.therapist_clients tc ON tc.therapist_user_id = p.therapist_user_id AND tc.client_user_id = p.client_user_id AND tc.status = 'active'
     WHERE p.therapist_user_id = therapist_plan_goals.therapist_user_id AND p.client_user_id = (SELECT auth.uid()) AND p.shared_with_client))
);
CREATE POLICY "Therapist adds goals for connected client"
ON public.therapist_plan_goals FOR INSERT TO authenticated
WITH CHECK (therapist_user_id = (SELECT auth.uid()) AND EXISTS (
  SELECT 1 FROM public.therapist_clients tc
  WHERE tc.therapist_user_id = (SELECT auth.uid()) AND tc.client_user_id = therapist_plan_goals.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist updates goals for connected client"
ON public.therapist_plan_goals FOR UPDATE TO authenticated
USING (therapist_user_id = (SELECT auth.uid()))
WITH CHECK (therapist_user_id = (SELECT auth.uid()) AND EXISTS (
  SELECT 1 FROM public.therapist_clients tc
  WHERE tc.therapist_user_id = (SELECT auth.uid()) AND tc.client_user_id = therapist_plan_goals.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist deletes own goals"
ON public.therapist_plan_goals FOR DELETE TO authenticated
USING (therapist_user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.touch_plan_goal()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.status = 'achieved' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'achieved') THEN NEW.achieved_at := now(); END IF;
  IF NEW.status <> 'achieved' THEN NEW.achieved_at := NULL; END IF;
  IF TG_OP = 'UPDATE' THEN
    NEW.therapist_user_id := OLD.therapist_user_id;
    NEW.client_user_id := OLD.client_user_id;
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_touch_plan_goal BEFORE INSERT OR UPDATE ON public.therapist_plan_goals
FOR EACH ROW EXECUTE FUNCTION public.touch_plan_goal();