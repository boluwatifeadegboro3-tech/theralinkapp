import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';

export interface SavedWorkItem {
  id: string;
  kind: 'tool';
  label: string;
  preview: string;
  createdAt: string;
  route: string;
}

/** Recent saved work from the therapeutic tools, deep-linked back to each tool. */
export function useSavedWork(limit = 5) {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedWorkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data } = await (supabase as any)
      .from('user_tool_entries')
      .select('id, tool_type, entry_data, created_at')
      .eq('user_id', user.id)
      .is('completed_at', null)
      .is('dismissed_at', null)
      .order('created_at', { ascending: false })
      .limit(limit * 4);

    const seen = new Set<string>();
    const merged: SavedWorkItem[] = [];

    for (const row of (data ?? []) as any[]) {
      const info = toolRouteInfo(row.tool_type);
      if (!info.isTool || !row.created_at) continue;
      // Collapse repeats of the same tool so the list stays useful.
      if (seen.has(info.route)) continue;
      seen.add(info.route);
      merged.push({
        id: row.id,
        kind: 'tool',
        label: info.label,
        preview: toolEntryPreview(row.tool_type, row.entry_data).slice(0, 90),
        createdAt: row.created_at,
        route: info.route,
      });
      if (merged.length >= limit) break;
    }

    setItems(merged);
    setLoading(false);
  }, [user, limit]);

  useEffect(() => {
    load();
  }, [load]);

  /** Mark an entry done or remove it from the list. The entry itself is kept. */
  const resolveItem = useCallback(
    async (id: string, action: 'completed' | 'dismissed') => {
      setItems((prev) => prev.filter((i) => i.id !== id));
      const patch =
        action === 'completed'
          ? { completed_at: new Date().toISOString() }
          : { dismissed_at: new Date().toISOString() };
      const { error } = await (supabase as any)
        .from('user_tool_entries')
        .update(patch)
        .eq('id', id);
      if (error) {
        console.warn('saved work update failed', error);
        void load();
      }
    },
    [load],
  );

  return {
    items,
    loading,
    refresh: load,
    markDone: (id: string) => resolveItem(id, 'completed'),
    remove: (id: string) => resolveItem(id, 'dismissed'),
  };
}

