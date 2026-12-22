-- 1. The live get_discoverable_therapists() had lost its approval gate again,
--    so a therapist whose listing was still waiting for review could appear
--    on Find support. Add the gate back by editing the live definition in
--    place (its column list differs from older copies in this repo), only if
--    it is missing. Safe to run more than once.
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'get_discoverable_therapists'
  LIMIT 1;
  IF d IS NOT NULL AND d NOT LIKE '%discoverable_status = ''approved''%' THEN
    d := replace(d, 'WHERE p.discoverable = true', 'WHERE p.discoverable = true AND p.discoverable_status = ''approved''');
    EXECUTE d;
  END IF;
END $$;

-- 2. Two triggers ran notify_therapist_client_request() on every new
--    connection request, so therapists got two notifications and two history
--    rows. Keep the original one.
DROP TRIGGER IF EXISTS trg_notify_therapist_client_request ON public.client_requests;
