import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import {
  flattenItemIds,
  normaliseLifeExperiences,
  type UserLifeExperience,
} from '@/lib/lifeExperiences';

export interface FocusAreasState {
  ids: string[]; // flat v2 ids
  grouped: UserLifeExperience[];
  customEntries: string[];
  updatedAt: string | null;
  loading: boolean;
  hasAny: boolean;
  refresh: () => Promise<void>;
}

/**
 * Single source of truth for the user's current Focus Areas.
 * Returns flat v2 ids + custom "Something else" entries + updatedAt
 * so consumers can re-derive adaptive content on next mount.
 */
export function useFocusAreas(): FocusAreasState {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>([]);
  const [grouped, setGrouped] = useState<UserLifeExperience[]>([]);
  const [customEntries, setCustomEntries] = useState<string[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) {
      setIds([]);
      setGrouped([]);
      setCustomEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('life_experiences, custom_focus_areas, focus_areas_updated_at, life_experiences_prompted_at, onboarding_goals')
      .eq('id', user.id)
      .maybeSingle();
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
    setIds(flat);
    setGrouped(normalised);
    setCustomEntries(customs);
    setUpdatedAt((data?.focus_areas_updated_at as string | null) ?? null);
    setLoading(false);

  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    ids,
    grouped,
    customEntries,
    updatedAt,
    loading,
    hasAny: ids.length > 0 || customEntries.length > 0,
    refresh: load,
  };
}
