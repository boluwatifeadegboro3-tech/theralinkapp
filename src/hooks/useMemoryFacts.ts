import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface MemoryFact {
  id: string;
  kind: string;
  scope: 'stable' | 'active';
  subject: string;
  detail: string | null;
  meta: Record<string, any>;
  certainty: 'observed' | 'likely' | 'hypothesis';
  importance: number;
  user_pinned: boolean;
  user_forgotten: boolean;
  mention_count: number;
  last_seen_at: string;
  expires_at: string | null;
  related_fact_id: string | null;
  situation_id: string | null;
}

/**
 * Read & lightly mutate Thera's memory facts for the current user.
 * Inserts/extraction happen server-side via the extract-memory-facts edge fn.
 */
export function useMemoryFacts(opts: { includeForgotten?: boolean } = {}) {
  const { user } = useAuth();
  const [facts, setFacts] = useState<MemoryFact[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    if (!user) { setFacts([]); setLoading(false); return; }
    setLoading(true);
    try {
      let q = supabase
        .from('user_memory_facts' as any)
        .select('*')
        .eq('user_id', user.id);
      if (!opts.includeForgotten) q = q.eq('user_forgotten', false);
      const { data, error } = await q
        .order('importance', { ascending: false })
        .order('last_seen_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      setFacts((data as any) ?? []);
      setLoadFailed(false);
    } catch (e) {
      console.error('Failed to load memory facts:', e);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [user, opts.includeForgotten]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, [load]);

  const forget = useCallback(async (id: string) => {
    setFacts(prev => prev.filter(f => f.id !== id));
    await supabase.from('user_memory_facts' as any).update({ user_forgotten: true }).eq('id', id);
  }, []);

  const pin = useCallback(async (id: string, pinned: boolean) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, user_pinned: pinned } : f));
    await supabase.from('user_memory_facts' as any).update({ user_pinned: pinned }).eq('id', id);
  }, []);

  // Lets a person fix a fact's wording in place rather than forgetting it
  // outright — for when what's remembered is basically right but phrased
  // wrong, not something to stop tracking.
  const updateDetail = useCallback(async (id: string, detail: string) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, detail } : f));
    await supabase.from('user_memory_facts' as any).update({ detail }).eq('id', id);
  }, []);

  // Detaches just this one fact from whatever situation it was linked
  // into — a correction for when the AI wrongly judged two separate things
  // to be the same ongoing situation. Doesn't touch anything else in the
  // chain.
  const unlink = useCallback(async (id: string) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, related_fact_id: null, situation_id: null } : f));
    await supabase.from('user_memory_facts' as any).update({ related_fact_id: null, situation_id: null }).eq('id', id);
  }, []);

  return { facts, loading, loadFailed, refresh: load, forget, pin, unlink, updateDetail };
}
