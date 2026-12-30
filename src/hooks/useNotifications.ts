import { useEffect } from 'react';
import { channelId } from '@/lib/realtime';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

export interface NotificationRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string | null;
  route: string | null;
  data: Record<string, any> | null;
  read_at: string | null;
  dismissed_at: string | null;
  created_at: string;
}

/**
 * Kinds that live in the therapist Requests inbox. They always need a decision,
 * so they are handled there instead of duplicating as passive notifications.
 */
const REQUEST_KINDS = new Set(['session_request', 'client_connection_request']);

/**
 * useNotifications. list + realtime subscription for /notifications and bell.
 *
 * Excludes dismissed rows. Bounded to last 50.
 */
export function useNotifications() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<NotificationRow[]> => {
      const { data, error } = await (supabase as any)
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .is('dismissed_at', null)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return ((data ?? []) as NotificationRow[]).filter((n) => !REQUEST_KINDS.has(n.kind));
    },
  });

  // Realtime: refresh on any change to this user's notifications.
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`notifications:${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => {
          qc.invalidateQueries({ queryKey: ['notifications', user.id] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, qc]);

  const unreadCount = (query.data ?? []).filter((n) => !n.read_at).length;

  const markRead = async (id: string) => {
    await (supabase as any)
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', id)
      .is('read_at', null);
    qc.invalidateQueries({ queryKey: ['notifications', user?.id] });
  };

  const markAllRead = async () => {
    if (!user) return;
    await (supabase as any)
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .is('read_at', null);
    qc.invalidateQueries({ queryKey: ['notifications', user.id] });
  };

  const dismiss = async (id: string) => {
    await (supabase as any)
      .from('notifications')
      .update({ dismissed_at: new Date().toISOString() })
      .eq('id', id);
    qc.invalidateQueries({ queryKey: ['notifications', user?.id] });
  };

  /** Clears everything already read, for people who cannot swipe one away. */
  const dismissRead = async () => {
    if (!user) return;
    const { error } = await (supabase as any)
      .from('notifications')
      .update({ dismissed_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .is('dismissed_at', null)
      .not('read_at', 'is', null);
    if (error) notifyChangeFailed();
    qc.invalidateQueries({ queryKey: ['notifications', user.id] });
  };

  return {
    notifications: query.data ?? [],
    isLoading: query.isLoading,
    loadFailed: query.isError && !query.data,
    retry: query.refetch,
    unreadCount,
    markRead,
    markAllRead,
    dismiss,
    dismissRead,
  };
}
