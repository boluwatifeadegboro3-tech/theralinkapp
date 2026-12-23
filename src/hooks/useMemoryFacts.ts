import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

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

  // The screen changes at once; if the change did not save, show what is really
  // kept. Someone who asked for a memory to be forgotten must not be told it was.
  const save = useCallback(async (id: string, patch: Record<string, unknown>) => {
    const { error } = await supabase.from('user_memory_facts' as any).update(patch as never).eq('id', id);
    if (!error) return true;
    notifyChangeFailed();
    await load();
    return false;
  }, [load]);

  const forget = useCallback(async (id: string) => {
    setFacts(prev => prev.filter(f => f.id !== id));
    await save(id, { user_forgotten: true });
  }, [save]);

  const pin = useCallback(async (id: string, pinned: boolean) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, user_pinned: pinned } : f));
    await save(id, { user_pinned: pinned });
  }, [save]);

  // Lets a person fix a fact's wording in place rather than forgetting it
  // outright — for when what's remembered is basically right but phrased
  // wrong, not something to stop tracking.
  const updateDetail = useCallback(async (id: string, detail: string) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, detail } : f));
    return save(id, { detail });
  }, [save]);

  // Detaches just this one fact from whatever situation it was linked
  // into — a correction for when the AI wrongly judged two separate things
  // to be the same ongoing situation. Doesn't touch anything else in the
  // chain.
  const unlink = useCallback(async (id: string) => {
    setFacts(prev => prev.map(f => f.id === id ? { ...f, related_fact_id: null, situation_id: null } : f));
    await save(id, { related_fact_id: null, situation_id: null });
  }, [save]);

  return { facts, loading, loadFailed, refresh: load, forget, pin, unlink, updateDetail };
}
