-- therapist_client_messages.content has had no length limit since the
-- table was created — every other free-text field with a comparable
-- "one message" shape in this schema caps around 2000 chars (see e.g.
-- 20261002215356_...sql's client_nudges.message CHECK), chat messages
-- never got one.
--
-- A plain CHECK constraint isn't the right tool here: Postgres
-- re-validates the WHOLE row against every CHECK on every UPDATE, not
-- just the columns that changed — so marking an old, already-over-the-cap
-- message as read (an UPDATE that only touches read_at) would start
-- failing for any message sent before this limit existed. A BEFORE INSERT
-- trigger only ever runs on new rows, so existing messages — whatever
-- their length — are never re-validated by anything that merely updates
-- them later.
CREATE OR REPLACE FUNCTION public.enforce_message_length()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF char_length(NEW.content) > 2000 THEN
    RAISE EXCEPTION 'message_too_long' USING ERRCODE = '22001';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_message_length ON public.therapist_client_messages;
CREATE TRIGGER trg_enforce_message_length
BEFORE INSERT ON public.therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION public.enforce_message_length();
