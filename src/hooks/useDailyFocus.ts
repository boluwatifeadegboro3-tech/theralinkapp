import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import {
  FOCUS_LIBRARY,
  CATEGORY_LABEL,
  type DailyFocus,
  type FocusCategory,
} from '@/lib/todaysFocusLibrary';

export interface DailyFocusResult {
  focus: DailyFocus;
  categoryLabel: string;
  loading: boolean;
}

const FALLBACK: DailyFocus = FOCUS_LIBRARY[0];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function useDailyFocus(): DailyFocusResult {
  const { user } = useAuth();
  const [focus, setFocus] = useState<DailyFocus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const today = todayISO();

      // Try cached row first
      const { data: existing } = await supabase
        .from('daily_focus' as any)
        .select('*')
        .eq('user_id', user.id)
        .eq('focus_date', today)
        .maybeSingle();

      if (!cancelled && existing) {
        setFocus(rowToFocus(existing));
        setLoading(false);
        return;
      }

      // Generate via edge function
      try {
        const { data, error } = await supabase.functions.invoke('generate-todays-focus', {
          body: {},
        });
        if (!cancelled && !error && data?.focus) {
          setFocus(rowToFocus(data.focus));
          setLoading(false);
          return;
        }
      } catch (e) {
        console.error('useDailyFocus invoke failed', e);
      }

      if (!cancelled) {
        // Offline fallback: deterministic pick from the curated library
        const seed = hashSeed(`${user.id}-${today}`);
        setFocus(FOCUS_LIBRARY[seed % FOCUS_LIBRARY.length] ?? FALLBACK);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const current = focus ?? FALLBACK;
  return {
    focus: current,
    categoryLabel: CATEGORY_LABEL[current.category as FocusCategory] ?? '',
    loading,
  };
}

function rowToFocus(row: any): DailyFocus {
  return {
    id: row.id ?? 'today',
    category: row.category,
    title: row.title,
    prompt: row.prompt,
    ctaLabel: row.cta_label ?? row.ctaLabel,
    ctaRoute: row.cta_route ?? row.ctaRoute,
  };
}

function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
