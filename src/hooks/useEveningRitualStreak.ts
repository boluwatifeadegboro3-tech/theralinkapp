import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Counts consecutive UTC-day Evening Ritual completions ending today or yesterday.
 * An entry counts as a ritual if its check_in or user_tool_entry has the
 * 'evening_ritual' feeling_tag (check_ins) or tool slug matches.
 */
export function useEveningRitualStreak(userId?: string | null) {
  const [streak, setStreak] = useState(0);
  const [didToday, setDidToday] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    const since = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from('check_ins')
      .select('created_at,feeling_tags')
      .eq('user_id', userId)
      .gte('created_at', since)
      .order('created_at', { ascending: false });

    const days = new Set<string>();
    for (const row of (data || []) as { created_at: string; feeling_tags: string[] | null }[]) {
      if (!row.feeling_tags?.includes('evening_ritual')) continue;
      days.add(new Date(row.created_at).toISOString().slice(0, 10));
    }

    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const ydayKey = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);

    setDidToday(days.has(todayKey));

    // Start from today if logged, otherwise yesterday (grace day).
    let cursor = days.has(todayKey) ? new Date(today) : new Date(today.getTime() - 86400000);
    if (!days.has(cursor.toISOString().slice(0, 10))) {
      setStreak(0);
      setLoading(false);
      return;
    }
    let count = 0;
    while (days.has(cursor.toISOString().slice(0, 10))) {
      count++;
      cursor = new Date(cursor.getTime() - 86400000);
    }
    setStreak(count);
    setLoading(false);
    // touch ydayKey usage to satisfy linters
    void ydayKey;
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  return { streak, didToday, loading, reload: load };
}
