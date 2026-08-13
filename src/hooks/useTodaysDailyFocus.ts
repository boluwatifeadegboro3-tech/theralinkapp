import { invokeFn } from "@/lib/invokeFn";
import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { cleanAiText, cleanAiTextOrNull } from '@/lib/text/cleanAiText';

export type FocusStepWhen = 'Right now' | 'Later today' | 'Tonight';

export interface FocusStep {
  when: FocusStepWhen;
  instruction: string;
  tool: 'moment' | 'journal' | 'reflect' | 'thera_ai' | 'ritual' | 'ground' | 'breathe' | 'none';
  route: string;
}

export type FocusSlotKey = 'right_now' | 'later_today' | 'tonight';

export interface FocusCompletion {
  slot: FocusSlotKey;
  tool_used: string;
  completed_at: string;
  note?: string;
}

export interface FocusCarryContext {
  yesterday_theme?: string | null;
  yesterday_completed_slots?: FocusSlotKey[];
  last_3_days_themes?: string[];
  continuity_note?: string | null;
}

export interface TodaysDailyFocus {
  theme: string;
  opening_line: string;
  pattern_line?: string | null;
  steps: FocusStep[];
  focus_date: string;
  completions: FocusCompletion[];
  carry_context: FocusCarryContext;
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
  const completions: FocusCompletion[] = Array.isArray(row.completions) ? row.completions : [];
  const carry: FocusCarryContext =
    row.carry_context && typeof row.carry_context === 'object' ? row.carry_context : {};
  return {
    theme: cleanAiText(row.theme ?? row.title ?? ''),
    opening_line: cleanAiText(row.opening_line ?? row.anchor ?? ''),
    pattern_line: cleanAiTextOrNull(row.pattern_line),
    steps: (steps as FocusStep[]).map((s: any) => ({
      ...s,
      title: cleanAiText(s?.title ?? ''),
      description: s?.description ? cleanAiText(s.description) : s?.description,
    })) as FocusStep[],
    focus_date: row.focus_date,
    completions,
    carry_context: carry,
  };
}


/* ------------------------------------------------------------------ */
/* Module-level cache + localStorage mirror                             */
/*                                                                      */
/* Today's Focus should feel instant on every dashboard return. We keep */
/* an in-memory map keyed by `${userId}:${date}` and mirror the current */
/* entry into localStorage so a cold tab boot can hydrate synchronously.*/
/* ------------------------------------------------------------------ */

interface CacheEntry {
  focus: TodaysDailyFocus;
  fetchedAt: number;
}

const memoryCache = new Map<string, CacheEntry>();
const LS_KEY = 'theralink:todays-focus:v1';

function cacheKey(userId: string, date: string) {
  return `${userId}:${date}`;
}

function readLocalStorage(userId: string, date: string): CacheEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.userId !== userId || parsed?.date !== date) return null;
    const focus = parsed?.focus as TodaysDailyFocus | undefined;
    if (!focus || !Array.isArray(focus.steps) || focus.steps.length !== 3) return null;
    return { focus, fetchedAt: parsed.fetchedAt ?? 0 };
  } catch {
    return null;
  }
}

function writeLocalStorage(userId: string, date: string, entry: CacheEntry) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LS_KEY,
      JSON.stringify({ userId, date, focus: entry.focus, fetchedAt: entry.fetchedAt }),
    );
  } catch {
    /* ignore */
  }
}

function hydrateCache(userId: string, date: string): CacheEntry | null {
  const key = cacheKey(userId, date);
  const mem = memoryCache.get(key);
  if (mem) return mem;
  const ls = readLocalStorage(userId, date);
  if (ls) {
    memoryCache.set(key, ls);
    return ls;
  }
  return null;
}

function primeCache(userId: string, date: string, focus: TodaysDailyFocus) {
  const entry: CacheEntry = { focus, fetchedAt: Date.now() };
  memoryCache.set(cacheKey(userId, date), entry);
  writeLocalStorage(userId, date, entry);
}

export function useTodaysDailyFocus() {
  const { user } = useAuth();
  const { updatedAt } = useFocusAreas();
  const [today, setToday] = useState<string>(() => localDateISO());

  // Hydrate synchronously so the first render already has the cached focus.
  // No `loading=true` flash on back-navigation.
  const initialCached = user?.id ? hydrateCache(user.id, today) : null;
  const [focus, setFocus] = useState<TodaysDailyFocus | null>(initialCached?.focus ?? null);
  const [loading, setLoading] = useState<boolean>(!initialCached);

  // Track in-flight fetches per (user, date) so remounts don't stampede.
  const inflightRef = useRef<Map<string, Promise<void>>>(new Map());

  // Tick every minute to catch local midnight rollover.
  useEffect(() => {
    const id = setInterval(() => {
      const next = localDateISO();
      setToday((prev) => (prev === next ? prev : next));
    }, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  // When the day rolls over, drop any stale in-memory entry for the old day
  // (we don't need it anymore) and re-hydrate the new day if present.
  useEffect(() => {
    if (!user?.id) return;
    const cached = hydrateCache(user.id, today);
    if (cached) {
      setFocus(cached.focus);
      setLoading(false);
    } else {
      // No cache for today. force a load below.
      setFocus(null);
      setLoading(true);
    }
  }, [user?.id, today]);

  const load = useCallback(
    async (opts: {
      force?: boolean;
      preserveHeader?: boolean;
      silent?: boolean;
      lifeExperienceIds?: string[];
      customEntries?: string[];
      completedSlots?: Array<{ slot: FocusSlotKey; tool_used: string; note?: string }>;
    } = {}) => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      const local_date = localDateISO();
      const key = cacheKey(user.id, local_date);
      const focusUpdated = updatedAt ? new Date(updatedAt).getTime() : 0;
      const cached = hydrateCache(user.id, local_date);
      const hasCompletions = !!opts.completedSlots?.length;

      // If we already have a valid cache and no reason to refresh, bail.
      const stale = focusUpdated > (cached?.fetchedAt ?? 0);
      if (cached && !opts.force && !stale && !hasCompletions) {
        setFocus(cached.focus);
        setLoading(false);
        return;
      }

      // Silent refresh: keep whatever is currently shown while we work.
      if (!opts.silent && !cached) setLoading(true);

      // De-dupe concurrent invokes of the same (user, date).
      const existing = inflightRef.current.get(key);
      if (existing && !opts.force && !hasCompletions) return existing;

      const run = (async () => {
        // Cheap path: check the row directly first. skip when we have
        // completions to persist (always call the function in that case).
        if (!hasCompletions) {
          const { data: existingRow } = await supabase
            .from('daily_focus' as any)
            .select('*')
            .eq('user_id', user.id)
            .eq('focus_date', local_date)
            .maybeSingle();

          const rowFocus = rowToFocus(existingRow);
          const rowFetchedAt =
            existingRow && (existingRow as any).created_at
              ? new Date((existingRow as any).created_at).getTime()
              : 0;

          if (rowFocus && !opts.force && focusUpdated <= rowFetchedAt) {
            primeCache(user.id, local_date, rowFocus);
            setFocus(rowFocus);
            setLoading(false);
            return;
          }
        }

        try {
          const { data, error } = await invokeFn('generate-todays-focus', {
              local_date,
              force: opts.force || stale,
              preserve_header: !!opts.preserveHeader,
              preserve_completed: true,
              life_experiences: opts.lifeExperienceIds,
              custom_focus_areas: opts.customEntries,
              completed_slots: opts.completedSlots ?? [],
          });
          if (!error && data?.focus) {
            const next = rowToFocus(data.focus);
            if (next) {
              primeCache(user.id, local_date, next);
              setFocus(next);
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          console.error('useTodaysDailyFocus invoke failed', e);
        }

        // Fallback: whatever the DB currently has (or the cached value).
        const { data: fallbackRow } = await supabase
          .from('daily_focus' as any)
          .select('*')
          .eq('user_id', user.id)
          .eq('focus_date', local_date)
          .maybeSingle();
        const fallback = rowToFocus(fallbackRow) ?? cached?.focus ?? null;
        if (fallback) {
          primeCache(user.id, local_date, fallback);
          setFocus(fallback);
        }
        setLoading(false);
      })().finally(() => {
        inflightRef.current.delete(key);
      });

      inflightRef.current.set(key, run);
      return run;
    },
    [user?.id, updatedAt],
  );

  useEffect(() => {
    if (!user?.id) return;
    const cached = hydrateCache(user.id, today);
    if (cached) {
      // Cache hit — never flip to loading. Only refresh if focus areas were
      // updated more recently than the cached snapshot, and do it silently.
      const focusUpdated = updatedAt ? new Date(updatedAt).getTime() : 0;
      if (focusUpdated > cached.fetchedAt) {
        void load({ silent: true, preserveHeader: true });
      }
      return;
    }
    void load();
  }, [user?.id, today, updatedAt, load]);

  // Listen for global events fired after a check-in / journal / reflection is
  // saved. Refresh silently so the card cross-fades to new steps without a
  // shimmer.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent)?.detail ?? {};
      void load({
        force: true,
        preserveHeader: true,
        silent: true,
        lifeExperienceIds: Array.isArray(detail.lifeExperienceIds) ? detail.lifeExperienceIds : undefined,
        customEntries: Array.isArray(detail.customEntries) ? detail.customEntries : undefined,
      });
    };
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

  const completeStep = useCallback(
    (input: { slot: FocusSlotKey; tool_used: string; note?: string }) => {
      // Optimistic local update — append to the cached focus.completions so
      // the UI marks the slot as done immediately.
      setFocus((prev) => {
        if (!prev) return prev;
        if (prev.completions.some((c) => c.slot === input.slot)) return prev;
        const next = {
          ...prev,
          completions: [
            ...prev.completions,
            { slot: input.slot, tool_used: input.tool_used, completed_at: new Date().toISOString(), note: input.note },
          ],
        };
        if (user?.id) primeCache(user.id, prev.focus_date, next);
        return next;
      });
      return load({
        preserveHeader: true,
        silent: true,
        completedSlots: [{ slot: input.slot, tool_used: input.tool_used, note: input.note }],
      });
    },
    [load, user?.id],
  );

  return {
    focus,
    loading,
    refresh: (opts?: { lifeExperienceIds?: string[]; customEntries?: string[] }) =>
      load({ force: true, lifeExperienceIds: opts?.lifeExperienceIds, customEntries: opts?.customEntries }),
    refreshFromCheckin: () => load({ force: true, preserveHeader: true, silent: true }),
    completeStep,
  };
}
