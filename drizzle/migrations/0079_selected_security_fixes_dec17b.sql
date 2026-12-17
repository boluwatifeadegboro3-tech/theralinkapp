CREATE OR REPLACE FUNCTION public.enforce_client_request_status_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
  -- Background jobs and server code (no signed-in person) are not restricted here.
  IF v_uid IS NULL OR NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;

  IF OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'request_already_handled' USING ERRCODE = '42501';
  END IF;

  IF v_uid = OLD.therapist_user_id THEN
    IF NEW.status NOT IN ('accepted', 'declined') THEN
      RAISE EXCEPTION 'invalid_request_status' USING ERRCODE = '42501';
    END IF;
    IF NEW.status = 'accepted' AND OLD.expires_at IS NOT NULL AND OLD.expires_at <= now() THEN
      RAISE EXCEPTION 'request_expired' USING ERRCODE = '42501';
    END IF;
  ELSIF v_uid = OLD.client_user_id THEN
    IF NEW.status <> 'cancelled' THEN
      RAISE EXCEPTION 'invalid_request_status' USING ERRCODE = '42501';
    END IF;
  ELSE
    RAISE EXCEPTION 'not_your_request' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_client_request_status_transition ON public.client_requests;
CREATE TRIGGER trg_client_request_status_transition
  BEFORE UPDATE ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_client_request_status_transition();

CREATE OR REPLACE FUNCTION public.keep_check_in_time_honest()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Server code (no signed-in person) may set dates, e.g. demo data.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- Offline check-ins keep their real time when recent; anything else is stamped now.
    IF NEW.created_at IS NULL
       OR NEW.created_at > now() + interval '5 minutes'
       OR NEW.created_at < now() - interval '48 hours' THEN
      NEW.created_at := now();
    END IF;
  ELSE
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_keep_check_in_time_honest ON public.check_ins;
CREATE TRIGGER trg_keep_check_in_time_honest
  BEFORE INSERT OR UPDATE ON public.check_ins
  FOR EACH ROW EXECUTE FUNCTION public.keep_check_in_time_honest();