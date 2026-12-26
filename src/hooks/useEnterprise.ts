import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface Organization {
  id: string;
  name: string;
  type: string;
  logo_url: string | null;
  settings?: {
    allow_analytics_opt_out?: boolean;
    support_line_name?: string;
    support_line_contact?: string;
    wellbeing_contact_name?: string;
    wellbeing_contact_email?: string;
  };
}

export interface OrganizationMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  department_id?: string | null;
  profile?: {
    nickname: string | null;
    email: string;
  };
}

interface OrgMemberRow extends Omit<OrganizationMember, 'profile'> {
  nickname: string | null;
  email: string | null;
}

export interface OrganizationLicense {
  id: string;
  seat_count: number;
  used_seats: number;
  license_type: string;
  billing_period: string;
  expires_at: string | null;
  stripe_subscription_id?: string | null;
  stripe_customer_id?: string | null;
}

/** The organisation a person belongs to. People and the plan are read only for those who look after it. */
export function useEnterprise() {
  const { user } = useAuth();
  const userId = user?.id;
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [license, setLicense] = useState<OrganizationLicense | null>(null);
  const [isOrgAdmin, setIsOrgAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  // A failed read must never look like "no organisation", which opens the sign-up page.
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const { data: profile, error: profileError } = await supabase.from('profiles').select('organization_id').eq('id', userId).single();
      if (profileError) throw profileError;
      const orgId = profile?.organization_id;
      if (!orgId) {
        setOrganization(null);
        setFailed(false);
        return;
      }
      const [org, own] = await Promise.all([
        supabase.from('organizations').select('id, name, type, logo_url, settings').eq('id', orgId).maybeSingle(),
        supabase.from('organization_members').select('role').eq('organization_id', orgId).eq('user_id', userId).maybeSingle(),
      ]);
      if (org.error || own.error) throw org.error ?? own.error;
      const admin = own.data?.role === 'admin';
      if (!org.data) {
        // Members may not be allowed to read the row; they only need to know they belong.
        if (admin) throw new Error('Organisation not readable');
        setIsOrgAdmin(false);
        setOrganization({ id: orgId, name: '', type: '', logo_url: null });
        setFailed(false);
        return;
      }
      if (admin) {
        const [people, plan] = await Promise.all([
          (supabase as any).rpc('org_members_list', { p_org_id: orgId }) as PromiseLike<{ data: OrgMemberRow[] | null; error: unknown }>,
          supabase.from('organization_licenses').select('*').eq('organization_id', orgId).maybeSingle(),
        ]);
        if (people.error || plan.error) throw people.error ?? plan.error;
        setMembers((people.data ?? []).map(({ nickname, email, ...m }) => ({ ...m, profile: { nickname, email: email ?? '' } })));
        setLicense(plan.data ?? null);
      }
      // The logo is kept in a private folder, so it needs a link that expires.
      let logo = org.data.logo_url;
      if (logo && !logo.startsWith('http')) {
        const { data } = await supabase.storage.from('organization-logos').createSignedUrl(logo, 3600);
        logo = data?.signedUrl ?? null;
      }
      setIsOrgAdmin(admin);
      setOrganization({ ...org.data, logo_url: logo, settings: (org.data.settings ?? {}) as Organization['settings'] });
      setFailed(false);
    } catch (error) {
      console.error('Could not load the organisation:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setState runs after the awaited reads
    void load();
  }, [load]);

  return { organization, members, license, loading, failed, isOrgAdmin, refreshData: load };
}
