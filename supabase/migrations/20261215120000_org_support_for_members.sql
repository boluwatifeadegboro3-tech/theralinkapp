-- Lets a member read only the support details their organisation's admins
-- chose to share (employee assistance line, wellbeing contact), shown on
-- the member's Get help page. Members cannot read the rest of the
-- organisation row, so this narrow function returns just these fields.
CREATE OR REPLACE FUNCTION public.get_my_organization_support()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'organization_name', o.name,
    'support_line_name', o.settings->>'support_line_name',
    'support_line_contact', o.settings->>'support_line_contact',
    'wellbeing_contact_name', o.settings->>'wellbeing_contact_name',
    'wellbeing_contact_email', o.settings->>'wellbeing_contact_email'
  )
  FROM public.profiles p
  JOIN public.organizations o ON o.id = p.organization_id
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_my_organization_support() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_organization_support() TO authenticated;
