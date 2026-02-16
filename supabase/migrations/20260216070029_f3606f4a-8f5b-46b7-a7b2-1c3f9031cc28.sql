
CREATE OR REPLACE FUNCTION clear_org_id_on_member_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles
  SET organization_id = NULL
  WHERE id = OLD.user_id
    AND organization_id = OLD.organization_id;
  RETURN OLD;
END;
$$;

CREATE TRIGGER on_org_member_removed
  AFTER DELETE ON organization_members
  FOR EACH ROW
  EXECUTE FUNCTION clear_org_id_on_member_removal();
