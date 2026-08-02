import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Returns the number of active risk flags across this therapist's clients.
 * Used to render the alerts pill in the therapist header.
 */
export function useTherapistAlertsCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      // Get this therapist's connected client user_ids
      const { data: tcs } = await (supabase as any)
        .from('therapist_clients')
        .select('client_user_id')
        .eq('therapist_user_id', user.id)
        .eq('status', 'active');

      const clientIds: string[] = (tcs || [])
        .map((r: any) => r.client_user_id)
        .filter(Boolean);

      if (clientIds.length === 0) {
        if (!cancelled) setCount(0);
        return;
      }

      const { count: flagCount } = await supabase
        .from('risk_flags')
        .select('id', { count: 'exact', head: true })
        .in('user_id', clientIds)
        .eq('resolved', false);

      if (!cancelled) setCount(flagCount || 0);
    })();

    return () => { cancelled = true; };
  }, [user]);

  return { count };
}
