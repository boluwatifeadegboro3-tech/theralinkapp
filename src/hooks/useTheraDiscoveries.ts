import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface TheraDiscovery {
  id: string;
  kind: string;
  body: string;
  certainty: 'observed' | 'likely' | 'hypothesis';
  confidence: number;
  evidence: Record<string, unknown> | null;
  week_of: string;
  dismissed: boolean;
  user_marked_inaccurate: boolean;
  created_at: string;
}

/**
 * Reads recent Thera discoveries. Fire-and-forget triggers a weekly generation
 * once per user per week (the edge function is idempotent: it skips when a
 * row already exists for the current ISO week).
 */
export function useTheraDiscoveries(limit = 8) {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const qc = useQueryClient();
  const triggered = useRef(false);

  const query = useQuery({
    queryKey: ['thera-discoveries', user?.id, limit],
    queryFn: async () => {
      if (!user) return [] as TheraDiscovery[];
      const { data, error } = await supabase
        .from('thera_discoveries')
        .select('*')
        .eq('user_id', user.id)
        .eq('dismissed', false)
        .eq('user_marked_inaccurate', false)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as TheraDiscovery[];
    },
    enabled: !!user,
    staleTime: 5 * 60_000,
  });

  // Trigger weekly generation at most once per session, throttled per week in localStorage.
  useEffect(() => {
    if (!user || triggered.current) return;
    const weekKey = (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      d.setDate(d.getDate() + diff);
      return d.toISOString().slice(0, 10);
    })();
    const stamp = `thera_discoveries_week_${user.id}`;
    try {
      if (localStorage.getItem(stamp) === weekKey) return;
      localStorage.setItem(stamp, weekKey);
    } catch { /* ignore */ }
    triggered.current = true;
    supabase.functions.invoke('generate-weekly-discoveries', {
      body: { language: i18n.language },
    }).then(() => {
      qc.invalidateQueries({ queryKey: ['thera-discoveries', user.id] });
    }).catch(() => { /* ignore */ });
  }, [user, qc, i18n.language]);

  const dismiss = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('thera_discoveries').update({ dismissed: true }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['thera-discoveries', user?.id] }),
  });

  const markInaccurate = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('thera_discoveries').update({ user_marked_inaccurate: true }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['thera-discoveries', user?.id] }),
  });

  return {
    discoveries: query.data ?? [],
    loading: query.isLoading,
    dismiss: dismiss.mutate,
    markInaccurate: markInaccurate.mutate,
  };
}
