import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Total unread client messages across the therapist's whole active caseload
 * — the same query Therapist.tsx's fetchData() already runs per-client
 * (unreadByClientId), summed into one number. Used for the badge on the
 * Messages tab in the sidebar and bottom bar, mirroring useTherapistRequestCount.
 */
export function useTherapistUnreadMessageCount(): number {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const { data: activeClients } = await supabase
        .from('therapist_clients')
        .select('id')
        .eq('therapist_user_id', user.id)
        .eq('status', 'active');
      const activeClientIds = (activeClients ?? []).map((c) => c.id);
      if (activeClientIds.length === 0) {
        if (!cancelled) setCount(0);
        return;
      }

      const { count: c } = await supabase
        .from('therapist_client_messages')
        .select('id', { count: 'exact', head: true })
        .in('therapist_client_id', activeClientIds)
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
      .channel(`unread-message-count-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'therapist_client_messages' }, debounced)
      .subscribe();

    return () => {
      cancelled = true;
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
  }, [user]);

  return count;
}
