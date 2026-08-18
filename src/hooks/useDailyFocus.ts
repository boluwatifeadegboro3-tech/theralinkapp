import { invokeFn } from "@/lib/invokeFn";
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { getTimeAnchor, getTimeBand, type TimeBand } from '@/lib/todaysFocusAnchor';

export interface DailyFocusV3 {
  anchor: string;
  extension: string;
  ctaLabel: string;
  ctaRoute: string;
  category?: string;
}

export interface DailyFocusResult {
  focus: DailyFocusV3;
  band: TimeBand;
  loading: boolean;
}

function todayISO() {
  // Local calendar date (YYYY-MM-DD) so Today's Focus resets at the user's
  // local midnight, not UTC midnight — matches the "new focus_date row per
  // calendar day, no carry-over" requirement.
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function rowToFocus(row: any): DailyFocusV3 {
  return {
    anchor: row.anchor ?? row.title ?? '',
    extension: row.extension ?? row.prompt ?? '',
    ctaLabel: row.cta_label ?? row.ctaLabel ?? '',
    ctaRoute: row.cta_route ?? row.ctaRoute ?? 'none',
    category: row.category,
  };
}

export function useDailyFocus(): DailyFocusResult {
  const { user } = useAuth();
  const { ids, customEntries, updatedAt } = useFocusAreas();
  const [band, setBand] = useState<TimeBand>(() => getTimeBand());
  const [focus, setFocus] = useState<DailyFocusV3 | null>(null);
  const [loading, setLoading] = useState(true);

  // Re-check current band every 5 minutes so the anchor swaps as time of day shifts.
  useEffect(() => {
    const id = setInterval(() => {
      const next = getTimeBand();
      setBand((prev) => (prev === next ? prev : next));
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const anchor = getTimeAnchor().text;

      if (!user?.id) {
        if (!cancelled) {
          setFocus({ anchor, extension: '', ctaLabel: '', ctaRoute: 'none' });
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      const today = todayISO();
      const focusUpdated = updatedAt ? new Date(updatedAt).getTime() : 0;

      const { data: existing } = await supabase
        .from('daily_focus' as any)
        .select('*')
        .eq('user_id', user.id)
        .eq('focus_date', today)
        .eq('time_band', band)
        .maybeSingle();

      const cachedAt = existing && (existing as any).created_at
        ? new Date((existing as any).created_at).getTime()
        : 0;
      const stale = focusUpdated > cachedAt;

      if (!cancelled && existing && !stale) {
        setFocus(rowToFocus(existing));
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await invokeFn('generate-todays-focus', { force: stale, time_band: band, local_date: today });
        if (!cancelled && !error && data?.focus) {
          setFocus(rowToFocus(data.focus));
          setLoading(false);
          return;
        }
      } catch (e) {
        console.error('useDailyFocus invoke failed', e);
      }

      if (!cancelled) {
        // Anchor-only fallback — never leave Today's Focus blank.
        setFocus({ anchor, extension: '', ctaLabel: '', ctaRoute: 'none' });
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, updatedAt, band, ids.join(','), customEntries.join(',')]);

  const fallbackAnchor = getTimeAnchor().text;
  const current: DailyFocusV3 =
    focus ?? { anchor: fallbackAnchor, extension: '', ctaLabel: '', ctaRoute: 'none' };

  return { focus: current, band, loading };
}
