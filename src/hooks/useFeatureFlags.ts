import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const ANONYMOUS_ID_KEY = 'theralink_anonymous_id';

function getBucketId(userId?: string | null): string {
  if (userId) return userId;
  try {
    let id = localStorage.getItem(ANONYMOUS_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ANONYMOUS_ID_KEY, id);
    }
    return id;
  } catch {
    return 'anonymous';
  }
}

// Deterministic 0-99 bucket for a given (flag key, viewer) pair, so the
// same viewer always lands on the same side of a percentage rollout.
function bucketFor(key: string, bucketId: string): number {
  const input = `${key}:${bucketId}`;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 100;
}

interface FeatureFlagRow {
  key: string;
  enabled: boolean;
  rollout_percentage: number;
}

/** Fetches every switched-on flag once; evaluate individual flags with useFeatureFlag(). */
export function useFeatureFlags() {
  return useQuery({
    queryKey: ['feature-flags'],
    queryFn: async () => {
      // Non-admins can't read the flags table directly; this function only
      // returns the fields needed to evaluate flags that are switched on.
      const { data, error } = await (supabase as any).rpc('get_active_feature_flags');
      if (error) throw error;
      return (data ?? []) as FeatureFlagRow[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Resolves whether a named flag is on for the current viewer. Unknown keys
 * (not yet created in the admin console) default to off, so referencing a
 * flag before it exists never breaks anything.
 */
export function useFeatureFlag(key: string): boolean {
  const { user } = useAuth();
  const { data: flags } = useFeatureFlags();
  const flag = flags?.find((f) => f.key === key);
  if (!flag || !flag.enabled) return false;
  if (flag.rollout_percentage >= 100) return true;
  if (flag.rollout_percentage <= 0) return false;
  return bucketFor(key, getBucketId(user?.id)) < flag.rollout_percentage;
}
