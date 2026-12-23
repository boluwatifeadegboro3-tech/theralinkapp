import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';

/**
 * True only when a connected therapist will really see a check-in saved now.
 * Being connected is not enough: the person may have kept check-ins private or
 * not chosen yet. Unknown counts as false, so nobody is told something is
 * shared when it is not.
 */
export function useSharesCheckIns(): boolean {
  const { user } = useAuth();
  const { hasTherapist } = useLinkedTherapist();
  const [shares, setShares] = useState(false);
  const userId = user?.id;
  useEffect(() => {
    if (!userId || !hasTherapist) return;
    let alive = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('client_privacy_settings')
          .select('share_check_ins')
          .eq('user_id', userId)
          .maybeSingle();
        if (alive) setShares(!error && data?.share_check_ins === true);
      } catch {
        if (alive) setShares(false);
      }
    })();
    return () => { alive = false; };
  }, [userId, hasTherapist]);
  return hasTherapist && shares;
}
