import { useEffect } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PAUSABLE_AREAS } from '@/config/pausedAreas';

export const PAUSE_STATUS_KEY = ['pause-status'];
// Many cards use pause status; share one subscription per query client.
const listeners = new WeakMap<QueryClient, { users: number; channel: ReturnType<typeof supabase.channel> }>();

export function usePauseStatus() {
  const client = useQueryClient();
  useEffect(() => {
    let listener = listeners.get(client);
    if (!listener) {
      const refresh = () => { void client.invalidateQueries({ queryKey: PAUSE_STATUS_KEY }); };
      const channel = supabase.channel(`app-pauses-${crypto.randomUUID()}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'app_pause_state' }, refresh)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'app_pause_state' }, refresh)
        .subscribe((status) => { if (status === 'SUBSCRIBED') refresh(); });
      listener = { users: 0, channel };
      listeners.set(client, listener);
    }
    listener.users++;
    return () => {
      if (--listener.users === 0) {
        listeners.delete(client);
        void supabase.removeChannel(listener.channel);
      }
    };
  }, [client]);
  return useQuery({
    queryKey: PAUSE_STATUS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase.from('app_pause_state').select('key, enabled').in('key', PAUSABLE_AREAS.map((area) => area.flag));
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 0,
  });
}
