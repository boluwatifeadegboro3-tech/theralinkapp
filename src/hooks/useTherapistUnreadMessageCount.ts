import { useEffect, useState } from 'react';
import { channelId } from '@/lib/realtime';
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
  const [activeClientIds, setActiveClientIds] = useState<string[]>([]);

  // therapist_clients is inherently therapist-scoped, so this list can be
  // kept fresh with a direct eq. filter, independent of the message count
  // itself — refreshing it is what lets the message subscription below
  // pick up a newly added or removed client.
  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
      setActiveClientIds([]);
      return;
    }
    let cancelled = false;

    const loadIds = async () => {
      const { data } = await supabase
        .from('therapist_clients')
        .select('id')
        .eq('therapist_user_id', user.id)
        .eq('status', 'active');
      if (!cancelled) setActiveClientIds((data ?? []).map((c) => c.id));
    };
    loadIds();

    const channel = supabase
      .channel(`unread-message-count-clients-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_clients', filter: `therapist_user_id=eq.${user.id}` },
        loadIds,
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user]);

  const activeClientIdsKey = activeClientIds.join(',');

  useEffect(() => {
    if (!user || activeClientIds.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
      setCount(0);
      return;
    }
    let cancelled = false;

    const load = async () => {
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
      .channel(`unread-message-count-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_client_messages', filter: `therapist_client_id=in.(${activeClientIdsKey})` },
        debounced,
      )
      .subscribe();

    return () => {
      cancelled = true;
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, activeClientIdsKey]);

  return count;
}
