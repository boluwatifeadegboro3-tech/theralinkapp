import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import {
  FOCUS_LIBRARY,
  CATEGORY_LABEL,
  orientationFocusForHour,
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

// Same focus-area → category mapping used server-side (kept in sync).
const FOCUS_AREA_MAP: Array<{ match: string[]; categories: FocusCategory[] }> = [
  { match: ['anxiet', 'panic', 'worry'], categories: ['anxiety_management', 'mindfulness'] },
  { match: ['overthink', 'rumination', 'spiral'], categories: ['overthinking_reduction', 'mindfulness'] },
  { match: ['self_worth', 'self-worth', 'self_esteem', 'self-esteem', 'confidence', 'inner_critic'], categories: ['self_esteem', 'self_compassion'] },
  { match: ['boundar', 'people_pleas'], categories: ['boundaries', 'self_esteem'] },
  { match: ['stress', 'burnout', 'overwhelm'], categories: ['stress_management', 'mindfulness'] },
  { match: ['sleep', 'evening', 'insomnia'], categories: ['mindfulness', 'stress_management'] },
  { match: ['grief', 'loss'], categories: ['self_compassion', 'emotional_awareness'] },
  { match: ['trauma', 'ptsd', 'ground'], categories: ['self_compassion', 'mindfulness'] },
  { match: ['depress', 'low_mood', 'shutdown'], categories: ['self_compassion', 'resilience'] },
  { match: ['anger', 'irritab'], categories: ['emotional_awareness', 'mindfulness'] },
  { match: ['relationship', 'connection'], categories: ['boundaries', 'emotional_awareness'] },
];

function preferredCategoriesFor(ids: string[], custom: string[]): FocusCategory[] {
  const hay = [...ids, ...custom].map((s) => s.toLowerCase());
  const cats = new Set<FocusCategory>();
  for (const e of FOCUS_AREA_MAP) {
    if (e.match.some((m) => hay.some((h) => h.includes(m)))) e.categories.forEach((c) => cats.add(c));
  }
  return [...cats];
}

export function useDailyFocus(): DailyFocusResult {
  const { user } = useAuth();
  const { ids, customEntries, updatedAt } = useFocusAreas();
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
      const focusUpdated = updatedAt ? new Date(updatedAt).getTime() : 0;

      // Try cached row first — but only honor it if focus areas haven't changed since.
      const { data: existing } = await supabase
        .from('daily_focus' as any)
        .select('*')
        .eq('user_id', user.id)
        .eq('focus_date', today)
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

      // Generate (or regenerate) via edge function.
      try {
        const { data, error } = await supabase.functions.invoke('generate-todays-focus', {
          body: { force: stale },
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
        // No focus areas at all — show a time-of-day Orientation focus that
        // doesn't assume anything about what they're carrying.
        if (ids.length === 0 && customEntries.length === 0) {
          setFocus(orientationFocusForHour(new Date().getHours()));
          setLoading(false);
          return;
        }

        // Custom-only focus areas (no preset match) — quote their own words
        // back to them so the card still feels personal.
        const preferred = preferredCategoriesFor(ids, customEntries);
        if (preferred.length === 0 && customEntries.length > 0) {
          const firstCustom = customEntries[0].trim();
          setFocus({
            id: 'custom-focus',
            category: 'self_compassion',
            title: `Sitting with: ${firstCustom.slice(0, 40)}`,
            prompt: `You told us you're working on "${firstCustom}". One small sentence about how that has shown up today.`,
            ctaLabel: 'Write a line',
            ctaRoute: '/journal/new',
          });
          setLoading(false);
          return;
        }

        // Offline fallback: bias to focus-area categories, deterministic per day.
        const pool = preferred.length
          ? FOCUS_LIBRARY.filter((f) => preferred.includes(f.category))
          : FOCUS_LIBRARY;
        const seed = hashSeed(`${user.id}-${today}`);
        const picked = pool[seed % pool.length] ?? FALLBACK;
        setFocus(picked);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user?.id, updatedAt, ids.join(','), customEntries.join(',')]);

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
