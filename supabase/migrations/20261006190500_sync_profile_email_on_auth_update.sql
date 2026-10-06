-- profiles.email is populated once at signup (handle_new_user(), trigger
-- on_auth_user_created) but nothing has ever kept it in sync afterwards.
-- send-notification-emails (the function that actually emails every
-- notification type — daily quote, circle reminders, weekly summary,
-- check-in reminder, milestones) reads profiles.email, not auth.users.email.
-- A user who changes their account email after signup silently keeps
-- getting notification emails sent to their old address, with no error
-- anywhere a developer or the user themselves would see it.
CREATE OR REPLACE FUNCTION public.handle_user_email_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET email = NEW.email
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_updated ON auth.users;
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.handle_user_email_updated();

-- One-time backfill: pick up any accounts that have already drifted before
-- this trigger existed.
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id
  AND p.email IS DISTINCT FROM u.email;
