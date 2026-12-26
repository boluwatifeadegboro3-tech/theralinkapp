-- An admin can ask a waiting therapist applicant for what is missing, and the
-- applicant can then open their application again and add it.
-- Kept in its own table: changing the application itself would be refused by
-- the required-fields check for exactly the applications that are incomplete.
-- Safe to run more than once.
CREATE TABLE IF NOT EXISTS public.therapist_application_asks (
  application_id uuid PRIMARY KEY REFERENCES public.therapist_applications(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  items text[] NOT NULL,
  asked_by uuid,
  asked_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.therapist_application_asks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.therapist_application_asks FROM anon, authenticated;
GRANT SELECT ON public.therapist_application_asks TO authenticated;

DROP POLICY IF EXISTS "Applicant and admins read the ask" ON public.therapist_application_asks;
CREATE POLICY "Applicant and admins read the ask" ON public.therapist_application_asks
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.admin_ask_applicant(_application_id uuid, _items text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user uuid;
  _status text;
  _names text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501';
  END IF;
  SELECT user_id, status INTO _user, _status FROM public.therapist_applications WHERE id = _application_id;
  IF _user IS NULL THEN RAISE EXCEPTION 'application_not_found'; END IF;
  IF _status <> 'pending' THEN RAISE EXCEPTION 'application_not_pending'; END IF;

  SELECT string_agg(n.name, ', ' ORDER BY n.pos) INTO _names
  FROM (VALUES
    (1, 'name', 'name and title'), (2, 'registration', 'registration'), (3, 'experience', 'years of experience'),
    (4, 'photo_id', 'photo ID'), (5, 'photo', 'profile photo'), (6, 'about', 'bio, areas and languages'),
    (7, 'training', 'education and training'), (8, 'between', 'support between sessions')
  ) AS n(pos, key, name)
  WHERE n.key = ANY (_items);
  IF _names IS NULL THEN RAISE EXCEPTION 'nothing_to_ask'; END IF;

  INSERT INTO public.therapist_application_asks (application_id, user_id, items, asked_by, asked_at)
  VALUES (_application_id, _user, _items, auth.uid(), now())
  ON CONFLICT (application_id) DO UPDATE
    SET items = excluded.items, asked_by = excluded.asked_by, asked_at = excluded.asked_at;

  PERFORM public._create_notification(
    _user, 'therapist_application_missing',
    'Your application needs a little more',
    'Please add: ' || _names || '. Then we can finish checking it.',
    '/therapist-pending', jsonb_build_object('application_id', _application_id));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_ask_applicant(uuid, text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_ask_applicant(uuid, text[]) TO authenticated;

-- Sending the application again, or a decision on it, answers the ask.
CREATE OR REPLACE FUNCTION public.clear_application_ask()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.submitted_at IS DISTINCT FROM OLD.submitted_at OR NEW.status IS DISTINCT FROM OLD.status THEN
    DELETE FROM public.therapist_application_asks WHERE application_id = NEW.id;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.clear_application_ask() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS trg_clear_application_ask ON public.therapist_applications;
CREATE TRIGGER trg_clear_application_ask AFTER UPDATE ON public.therapist_applications
  FOR EACH ROW EXECUTE FUNCTION public.clear_application_ask();

-- Should show 2.
SELECT count(*) AS should_be_2 FROM pg_proc WHERE proname IN ('admin_ask_applicant', 'clear_application_ask');
