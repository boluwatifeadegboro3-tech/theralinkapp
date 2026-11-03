import { useEffect, useState } from 'react';
import { channelId } from '@/lib/realtime';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Unread message count for one client/therapist connection, from the
 * client's side — mirrors useTherapistUnreadMessageCount's count-only
 * query (same read_at/sender_id shape), but scoped to a single
 * therapist_client_id rather than aggregated across a caseload, since a
 * client only ever has a handful of active connections rather than many.
 * Used for the badge on the "Message" button in MyTherapist.tsx.
 */
export function useClientUnreadMessageCount(therapistClientId: string | undefined): number {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user || !therapistClientId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
      setCount(0);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const { count: c } = await supabase
        .from('therapist_client_messages')
        .select('id', { count: 'exact', head: true })
        .eq('therapist_client_id', therapistClientId)
        .is('read_at', null)
        .neq('sender_id', user.id);
      if (!cancelled) setCount(c ?? 0);
    };

    load();

    let t: ReturnType<typeof setTimeout>;
    const debounced = () => {
      clearTimeout(t);
      t = setTimeout(load, 300);
    };
    const channel = supabase
      .channel(`client-unread-message-count-${therapistClientId}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_client_messages', filter: `therapist_client_id=eq.${therapistClientId}` },
        debounced,
      )
      .subscribe();

    return () => {
      cancelled = true;
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
  }, [user, therapistClientId]);

  return count;
}
