import { supabase } from '@/integrations/supabase/client';

export interface OrgChanges {
  name?: string;
  type?: string;
  logo_url?: string;
  support_line_name?: string;
  support_line_contact?: string;
  wellbeing_contact_name?: string;
  wellbeing_contact_email?: string;
  allow_analytics_opt_out?: boolean;
}

/** Saves only what changed. Returns false when it did not reach the database. */
export async function saveOrgDetails(organizationId: string, changes: OrgChanges): Promise<boolean> {
  const { error } = await (supabase as any).rpc('org_update_details', { p_org_id: organizationId, p_changes: changes });
  if (error) console.error('Organisation change not saved:', error);
  return !error;
}
