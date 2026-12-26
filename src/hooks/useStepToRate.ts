import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

export interface StepToRate { id: string; action_title: string }

const DISMISS_KEY = 'theralink:step-check-dismissed';

function dismissedIds(): string[] {
  try { return JSON.parse(localStorage.getItem(DISMISS_KEY) || '[]'); } catch { return []; }
}

/**
 * The latest finished step nobody has said "helped" or "not really" about: a
 * Today's focus step from today, or anything finished in the last three days.
 * The answer shapes tomorrow's plan (generate-focus-plan avoids steps that did
 * not help and brings back ones that did). "Not now" is kept on this device.
 */
export function useStepToRate() {
  const { user } = useAuth();
  const [closed, setClosed] = useState<string[]>(dismissedIds);

  const { data } = useQuery({
    queryKey: ['unanswered-step', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<StepToRate[]> => {
      const since = new Date(Date.now() - 3 * 86400000).toISOString();
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const { data: rows, error } = await supabase
        .from('action_completions')
        .select('id, action_title, action_source, completed_at')
        .eq('user_id', user!.id)
        .is('found_helpful', null)
        .gte('completed_at', since)
        .order('completed_at', { ascending: false })
        .limit(12);
      if (error) throw error;
      // Moments and tools ask on their own last screen, so today only plan steps are asked about here.
      return (rows ?? []).filter((r) => r.action_title && (r.action_source === 'focus_recommendation' || new Date(r.completed_at) < today));
    },
  });

  const step = data?.find((r) => !closed.includes(r.id)) ?? null;
  const close = useCallback((id: string) => setClosed((cur) => [...cur, id]), []);

  const answer = useCallback(async (id: string, helped: boolean) => {
    close(id);
    const { error } = await supabase.from('action_completions').update({ found_helpful: helped }).eq('id', id).eq('user_id', user!.id);
    if (error) {
      setClosed((cur) => cur.filter((x) => x !== id));
      notifyChangeFailed();
    }
  }, [close, user]);

  const notNow = useCallback((id: string) => {
    close(id);
    try { localStorage.setItem(DISMISS_KEY, JSON.stringify([...dismissedIds(), id].slice(-50))); } catch { /* optional */ }
  }, [close]);

  return { step, answer, notNow };
}
