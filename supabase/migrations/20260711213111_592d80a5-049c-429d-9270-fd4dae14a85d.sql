
-- Replace recipient UPDATE policy with a strict one, and add a trigger enforcing that only read_at can change.
DROP POLICY IF EXISTS "Recipients can mark messages as read" ON public.encouragement_messages;

CREATE POLICY "Recipients can mark messages as read"
ON public.encouragement_messages
FOR UPDATE
USING (auth.uid() = to_user)
WITH CHECK (auth.uid() = to_user);

CREATE OR REPLACE FUNCTION public.enforce_encouragement_read_only_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only the recipient path is restricted here; senders are not allowed to UPDATE by policy.
  IF auth.uid() = OLD.to_user AND auth.uid() IS DISTINCT FROM OLD.from_user THEN
    IF NEW.from_user       IS DISTINCT FROM OLD.from_user
    OR NEW.to_user         IS DISTINCT FROM OLD.to_user
    OR NEW.partnership_id  IS DISTINCT FROM OLD.partnership_id
    OR NEW.message         IS DISTINCT FROM OLD.message
    OR NEW.message_type    IS DISTINCT FROM OLD.message_type
    OR NEW.created_at      IS DISTINCT FROM OLD.created_at
    THEN
      RAISE EXCEPTION 'Recipients may only mark encouragement messages as read';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_encouragement_read_only_update ON public.encouragement_messages;
CREATE TRIGGER enforce_encouragement_read_only_update
BEFORE UPDATE ON public.encouragement_messages
FOR EACH ROW EXECUTE FUNCTION public.enforce_encouragement_read_only_update();
