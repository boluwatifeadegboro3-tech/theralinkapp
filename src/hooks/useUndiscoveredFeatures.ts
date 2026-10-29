import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type DiscoverableFeatureKey =
  | 'library'
  | 'circles'
  | 'toolkit'
  | 'thera'
  | 'wellbeing_goal'
  | 'assessments'
  | 'journal';

// One real-usage table per feature — "undiscovered" means the user has
// never created a row here, not a separate tracked "seen" flag, so it's
// always accurate even if they found the feature before this existed.
const USAGE_TABLES: Record<DiscoverableFeatureKey, string> = {
  library: 'module_completions',
  circles: 'circle_members',
  toolkit: 'user_tool_entries',
  thera: 'chat_conversations',
  wellbeing_goal: 'wellbeing_goals',
  assessments: 'clinical_assessments',
  journal: 'reflections',
};

/**
 * Returns the feature keys this user has never used, or null while loading.
 * Backs the dashboard's "something new to try" nudge so returning users
 * keep discovering features instead of the dashboard looking identical
 * forever after day one.
 */
export function useUndiscoveredFeatures(): DiscoverableFeatureKey[] | null {
  const { user } = useAuth();
  const [keys, setKeys] = useState<DiscoverableFeatureKey[] | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const entries = Object.entries(USAGE_TABLES) as [DiscoverableFeatureKey, string][];
      const results = await Promise.all(
        entries.map(([, table]) =>
          (supabase as any)
            .from(table)
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id),
        ),
      );
      if (cancelled) return;
      const undiscovered = entries
        .filter(([key], i) => key !== 'wellbeing_goal' && (results[i].count ?? 0) === 0)
        .map(([key]) => key);
      setKeys(undiscovered);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return keys;
}
