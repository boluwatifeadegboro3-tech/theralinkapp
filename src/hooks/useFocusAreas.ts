import { useEffect, useMemo, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { focusIdsForSuggestions } from '@/lib/focusWords';
import {
  flattenItemIds,
  normaliseLifeExperiences,
  type UserLifeExperience,
} from '@/lib/lifeExperiences';

export interface FocusAreasState {
  ids: string[]; // flat v2 ids
  /** The same, with what they typed themselves and wrote in their notes turned into the closest areas: use it to choose topics and reads. */
  suggestIds: string[];
  grouped: UserLifeExperience[];
  customEntries: string[];
  /** What the person wrote about each area, by its id or its own words; null until read. */
  context: Record<string, string> | null;
  updatedAt: string | null;
  loading: boolean;
  hasAny: boolean;
  refresh: () => Promise<void>;
}

type CachedFocusAreas = Pick<FocusAreasState, 'ids' | 'grouped' | 'customEntries' | 'updatedAt'> & { context?: Record<string, string> | null };
const focusAreasCache = new Map<string, CachedFocusAreas>();

// The in-memory Map above only survives in-app navigation — it's empty again
// on every full/cold page load, which is exactly when "Right now" (the
// dashboard section backed by this hook) shows its slowest, longest-visible
// skeleton. Persisting the last known value lets a cold load render instantly
// from what we already knew, while load() below still always runs and
// quietly refreshes it — never a stale-forever value, just a faster first
// paint. Guarded throughout: private browsing / blocked storage must not
// break the hook, only skip the shortcut.
function localCacheKey(userId: string) {
  return `theralink_focus_areas:${userId}`;
}
function readLocalCache(userId: string): CachedFocusAreas | null {
  try {
    const raw = localStorage.getItem(localCacheKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.ids) || !Array.isArray(parsed.grouped) || !Array.isArray(parsed.customEntries)) return null;
    return parsed as CachedFocusAreas;
  } catch {
    return null;
  }
}
function writeLocalCache(userId: string, value: CachedFocusAreas) {
  try {
    localStorage.setItem(localCacheKey(userId), JSON.stringify(value));
  } catch {
    // private browsing / storage full / blocked — the hook still works,
    // it just won't speed up the next cold load.
  }
}

/**
 * Single source of truth for the user's current Focus Areas.
 * Returns flat v2 ids + custom "Something else" entries + updatedAt
 * so consumers can re-derive adaptive content on next mount.
 */
export function useFocusAreas(): FocusAreasState {
  const { user } = useAuth();
  const cached = user?.id ? focusAreasCache.get(user.id) ?? readLocalCache(user.id) ?? undefined : undefined;
  const [ids, setIds] = useState<string[]>(cached?.ids ?? []);
  const [grouped, setGrouped] = useState<UserLifeExperience[]>(cached?.grouped ?? []);
  const [customEntries, setCustomEntries] = useState<string[]>(cached?.customEntries ?? []);
  const [context, setContext] = useState<Record<string, string> | null>(cached?.context ?? null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(cached?.updatedAt ?? null);
  const [loading, setLoading] = useState(!cached);

  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- deliberately depends on user?.id, not the whole user object, to avoid recreating load when the user reference churns without id changing; the body only ever reads user.id
  const load = useCallback(async () => {
    if (!user?.id) {
      setIds([]);
      setGrouped([]);
      setCustomEntries([]);
      setContext(null);
      setLoading(false);
      return;
    }
    const existing = focusAreasCache.get(user.id) ?? readLocalCache(user.id);
    if (!existing) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('life_experiences, custom_focus_areas, focus_area_context, focus_areas_updated_at, life_experiences_prompted_at, onboarding_goals')
        .eq('id', user.id)
        .maybeSingle();
      // Keep what is known; never remember a failed read as "none chosen".
      if (error) throw error;
      const normalised = normaliseLifeExperiences(data?.life_experiences);
      let flat = flattenItemIds(data?.life_experiences);
      const customs = (data?.custom_focus_areas as string[] | null) ?? [];
      const promptedAt = (data as any)?.life_experiences_prompted_at ?? null;
      // Legacy fallback: only when the user has NEVER saved carrying tags
      // (no prompt timestamp AND no custom entries). Otherwise respect their
      // explicit choice, even if life_experiences ended up empty (e.g. only
      // "Something else" was picked).
      if (flat.length === 0 && !promptedAt && customs.length === 0 && Array.isArray(data?.onboarding_goals)) {
        flat = flattenItemIds(data.onboarding_goals);
      }
      const stored = (data as any)?.focus_area_context;
      const written: Record<string, string> = {};
      if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
        for (const [key, value] of Object.entries(stored)) if (typeof value === 'string' && value.trim()) written[key] = value;
      }
      const next = {
        context: written,
        ids: flat,
        grouped: normalised,
        customEntries: customs,
        updatedAt: (data?.focus_areas_updated_at as string | null) ?? null,
      };
      focusAreasCache.set(user.id, next);
      writeLocalCache(user.id, next);
      setIds(next.ids);
      setGrouped(next.grouped);
      setCustomEntries(next.customEntries);
      setContext(next.context);
      setUpdatedAt(next.updatedAt);
    } catch (e) {
      console.error('Failed to load focus areas:', e);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    load();
  }, [load]);

  const suggestIds = useMemo(() => focusIdsForSuggestions(ids, customEntries, context), [ids, customEntries, context]);

  return {
    ids,
    suggestIds,
    grouped,
    customEntries,
    context,
    updatedAt,
    loading,
    hasAny: ids.length > 0 || customEntries.length > 0,
    refresh: load,
  };
}
