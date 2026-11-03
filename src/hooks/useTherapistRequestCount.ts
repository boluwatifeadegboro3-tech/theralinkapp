import { useEffect, useState } from 'react';
import { channelId } from '@/lib/realtime';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Counts everything sitting in the therapist Requests inbox that still needs
 * a decision: inbound connection requests, inbound session requests from
 * connected clients, and public (marketplace) session requests.
 *
 * Used for the badge on the Requests tab in the sidebar and bottom bar.
 */
export function useTherapistRequestCount(): number {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
      setCount(0);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const [publicRes, connRes, tcRes] = await Promise.all([
        supabase
          .from('public_session_requests')
          .select('id', { count: 'exact', head: true })
          .eq('therapist_user_id', user.id)
          .eq('status', 'new'),
        supabase
          .from('client_requests')
          .select('id', { count: 'exact', head: true })
          .eq('therapist_user_id', user.id)
          .eq('status', 'pending'),
        (supabase as any)
          .from('therapist_clients')
          .select('id')
          .eq('therapist_user_id', user.id)
          .eq('status', 'active'),
      ]);

      let sessionPending = 0;
      const tcIds = ((tcRes as any)?.data ?? []).map((r: any) => r.id);
      if (tcIds.length > 0) {
        const { count: c } = await (supabase as any)
          .from('session_requests')
          .select('id', { count: 'exact', head: true })
          .in('therapist_client_id', tcIds)
          .eq('status', 'pending');
        sessionPending = c ?? 0;
      }

      if (cancelled) return;
      setCount((publicRes.count ?? 0) + (connRes.count ?? 0) + sessionPending);
    };

    load();

    let t: any;
    const debounced = () => {
      clearTimeout(t);
      t = setTimeout(load, 300);
    };
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel(`request-count-${user.id}-${channelId()}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'client_requests', filter: `therapist_user_id=eq.${user.id}` }, debounced)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'public_session_requests', filter: `therapist_user_id=eq.${user.id}` }, debounced)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'session_requests' }, debounced);
      channel.subscribe();
    } catch (err) {
      // Live updates are a nicety: the count still loads and refreshes normally.
      console.warn('[requests] live updates unavailable', err);
    }

    return () => {
      cancelled = true;
      clearTimeout(t);
      if (channel) supabase.removeChannel(channel);
    };
  }, [user]);

  return count;
}
