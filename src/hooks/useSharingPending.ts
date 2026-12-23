import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * True when a connected client has not answered what they want to share yet, so
 * an empty page is not read as an empty week. False when unknown: a therapist
 * is never told something about a client that we could not confirm.
 */
export function useSharingPending(clientId: string | null | undefined): boolean {
  const [pendingFor, setPendingFor] = useState<string | null>(null);
  useEffect(() => {
    if (!clientId) return;
    let alive = true;
    void (async () => {
      try {
        const { data, error } = await supabase.rpc('client_sharing_choice_pending' as never, { p_client_id: clientId } as never);
        if (alive) setPendingFor(!error && (data as unknown) === true ? clientId : null);
      } catch {
        if (alive) setPendingFor(null);
      }
    })();
    return () => { alive = false; };
  }, [clientId]);
  return !!clientId && pendingFor === clientId;
}
