import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const EMPTY = new Set<string>();

/**
 * Titles of focus steps the person said "Helped" for in the last 30 days
 * (and never "Not really"), lowercased. Mirrors how generate-focus-plan
 * reads the same answers, so a step that returns because it helped can say
 * so. Any read failure simply shows no label.
 */
export function useHelpedStepTitles(): Set<string> {
  const { user } = useAuth();
  const [titles, setTitles] = useState<Set<string>>(EMPTY);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('action_completions' as never)
          .select('action_title, found_helpful')
          .eq('user_id', user.id)
          .not('found_helpful', 'is', null)
          .gte('completed_at', since)
          .limit(200);
        if (cancelled || error || !Array.isArray(data)) return;
        const helped = new Set<string>();
        const notHelped = new Set<string>();
        for (const row of data as { action_title: string | null; found_helpful: boolean | null }[]) {
          const key = (row.action_title ?? '').trim().toLowerCase();
          if (!key) continue;
          if (row.found_helpful === false) notHelped.add(key);
          else if (row.found_helpful === true) helped.add(key);
        }
        notHelped.forEach((k) => helped.delete(k));
        setTitles(helped);
      } catch { /* no label */ }
    })();
    return () => { cancelled = true; };
  }, [user]);

  return titles;
}
