CREATE OR REPLACE FUNCTION public.connect_held_client_invites()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r record;
BEGIN
 IF NEW.role IN ('therapist'::public.app_role,'admin'::public.app_role) THEN
  FOR r IN SELECT id FROM public.client_therapist_invites WHERE status='awaiting_approval' AND accepted_by_user_id=NEW.user_id LOOP
   BEGIN
    PERFORM public._connect_client_invite(r.id,NEW.user_id);
   EXCEPTION WHEN check_violation THEN
    IF SQLERRM NOT LIKE 'Client limit reached.%' THEN RAISE; END IF;
    -- Keep this invitation waiting; do not roll back practitioner approval.
   END;
  END LOOP;
 END IF;
 RETURN NEW;
END $$;