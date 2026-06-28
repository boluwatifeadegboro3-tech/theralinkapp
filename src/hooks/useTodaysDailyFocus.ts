import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';

export type FocusStepWhen = 'Right now' | 'Later today' | 'Tonight';

export interface FocusStep {
  when: FocusStepWhen;
  instruction: string;
  tool: 'moment' | 'journal' | 'reflect' | 'thera_ai' | 'ritual' | 'ground' | 'breathe' | 'none';
  route: string;
}

export interface TodaysDailyFocus {
  theme: string;
  opening_line: string;
  steps: FocusStep[];
  focus_date: string;
}

function localDateISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function rowToFocus(row: any): TodaysDailyFocus | null {
  if (!row) return null;
  const steps = Array.isArray(row.steps) ? row.steps : null;
  if (!steps || steps.length !== 3) return null;
  return {
    theme: row.theme ?? row.title ?? '',
    opening_line: row.opening_line ?? row.anchor ?? '',
    steps: steps as FocusStep[],
    focus_date: row.focus_date,
  };
}

export function useTodaysDailyFocus() {
  const { user } = useAuth();
  const { updatedAt } = useFocusAreas();
  const [focus, setFocus] = useState<TodaysDailyFocus | null>(null);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState<string>(() => localDateISO());

  // Tick every minute to catch local midnight rollover.
  useEffect(() => {
    const id = setInterval(() => {
      const next = localDateISO();
      setToday((prev) => (prev === next ? prev : next));
    }, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const load = useCallback(async (opts: { force?: boolean; preserveHeader?: boolean } = {}) => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const local_date = localDateISO();
    const focusUpdated = updatedAt ? new Date(updatedAt).getTime() : 0;

    // Try cached row first.
    const { data: existing } = await supabase
      .from('daily_focus' as any)
      .select('*')
      .eq('user_id', user.id)
      .eq('focus_date', local_date)
      .maybeSingle();

    const cachedAt = existing && (existing as any).created_at
      ? new Date((existing as any).created_at).getTime()
      : 0;
    const stale = focusUpdated > cachedAt;
    const cached = rowToFocus(existing);

    if (cached && !opts.force && !stale) {
      setFocus(cached);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('generate-todays-focus', {
        body: {
          local_date,
          force: opts.force || stale,
          preserve_header: !!opts.preserveHeader,
        },
      });
      if (!error && data?.focus) {
        const next = rowToFocus(data.focus);
        if (next) {
          setFocus(next);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.error('useTodaysDailyFocus invoke failed', e);
    }

    setFocus(cached);
    setLoading(false);
  }, [user?.id, updatedAt]);

  useEffect(() => {
    load();
  }, [load, today]);

  // Listen for a global event fired when a new check-in is saved; quietly
  // refresh the steps while keeping the existing theme + opening line.
  useEffect(() => {
    const handler = () => load({ force: true, preserveHeader: true });
    if (typeof window !== 'undefined') {
      const events = [
        'theralink:checkin-saved',
        'theralink:journal-saved',
        'theralink:reflection-saved',
        'theralink:life-context-saved',
      ];
      events.forEach((e) => window.addEventListener(e, handler));
      return () => events.forEach((e) => window.removeEventListener(e, handler));
    }
  }, [load]);

  return {
    focus,
    loading,
    refresh: () => load({ force: true }),
    refreshFromCheckin: () => load({ force: true, preserveHeader: true }),
  };
}
