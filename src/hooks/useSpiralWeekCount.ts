import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

/**
 * useSpiralWeekCount — count grounding/spiral tool entries in the last 7 days.
 *
 * Powers the soft "worth mentioning next session?" nudge. Counts any
 * user_tool_entries row whose tool_type signals a spiral/grounding moment.
 */
const SPIRAL_TOOL_TYPES = [
  'grounding',
  'spiral_session',
  'emergency_calm',
  'spiral',
  'moment_spiralling',
];

export function useSpiralWeekCount() {
  const { user } = useAuth();
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { count: c } = await supabase
        .from('user_tool_entries')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .in('tool_type', SPIRAL_TOOL_TYPES)
        .gte('created_at', since);
      if (!cancelled) {
        setCount(c ?? 0);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return { count, loading };
}

/** ISO week string like "2026-W21" for dismissal scoping. */
export function getIsoWeekKey(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((+date - +yearStart) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}
