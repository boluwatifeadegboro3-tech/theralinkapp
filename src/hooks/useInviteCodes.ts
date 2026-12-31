import { useCallback, useEffect, useState } from 'react';
import { addDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { joinPath } from '@/lib/organisationDraft';

export interface InviteCode {
  id: string;
  code: string;
  uses_remaining: number | null;
  expires_at: string | null;
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  // Cryptographically secure so codes cannot be guessed or enumerated.
  return Array.from(crypto.getRandomValues(new Uint32Array(12)), (n) => chars[n % chars.length]).join('');
}

export const codeWorks = (c: InviteCode) =>
  !(c.expires_at && new Date(c.expires_at) < new Date()) && !(c.uses_remaining !== null && c.uses_remaining <= 0);

/** Opens the join page with the code already filled in. */
export const inviteLink = (code: string) => `${window.location.origin}${joinPath(code)}`;

export function useInviteCodes(organizationId: string) {
  const [codes, setCodes] = useState<InviteCode[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('org_invite_codes')
      .select('id, code, uses_remaining, expires_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });
    setFailed(!!error);
    if (!error) setCodes(data ?? []);
  }, [organizationId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setState runs after the awaited read
    void load();
  }, [load]);

  const create = async (days: number, uses: number | null): Promise<boolean> => {
    const { error } = await supabase.from('org_invite_codes').insert({
      organization_id: organizationId,
      code: generateCode(),
      uses_remaining: uses,
      expires_at: addDays(new Date(), days).toISOString(),
    });
    if (!error) await load();
    return !error;
  };

  const remove = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from('org_invite_codes').delete().eq('id', id);
    if (!error) await load();
    return !error;
  };

  return { codes, failed, reload: load, create, remove };
}
