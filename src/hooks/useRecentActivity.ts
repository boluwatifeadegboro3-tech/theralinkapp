import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface RecentItem {
  key: 'journal' | 'skill';
  label: string;
  description: string;
  to: string;
  at: string; // ISO
}

/**
 * Pulls the user's most recent journal/reflection and skill entry so the
 * dashboard can offer a "Continue where you left off" card.
 */
export function useRecentActivity() {
  const { user } = useAuth();
  const [items, setItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true);
    const sb = supabase as any;

    const [{ data: tools }, { data: reflections }] = await Promise.all([
      sb.from('user_tool_entries')
        .select('tool_type, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50),
      sb.from('check_ins')
        .select('id, created_at, reflection_text, free_text')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

    const list: RecentItem[] = [];

    const lastSkill = (tools ?? []).find((t: any) => !String(t.tool_type ?? '').startsWith('co-'));
    if (lastSkill) {
      list.push({
        key: 'skill',
        label: 'Try another grounding skill',
        description: 'Build on the last skill you tried.',
        to: '/tools',
        at: lastSkill.created_at,
      });
    }

    const lastJournal = (reflections ?? []).find(
      (r: any) => (r.reflection_text && r.reflection_text.trim()) || (r.free_text && r.free_text.trim())
    );
    if (lastJournal) {
      list.push({
        key: 'journal',
        label: 'Open your journal',
        description: 'Read your last reflection or add a new one.',
        to: '/journal',
        at: lastJournal.created_at,
      });
    }

    list.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
    setItems(list);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  return { items, loading, refresh };
}
