import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface WeeklyRecapPayload {
  mood_avg?: number | null;
  mood_trend?: 'up' | 'down' | 'flat' | null;
  check_in_count?: number;
  skills_practiced?: number;
  top_theme?: string | null;
  insight?: string | null;
  highlights?: string[];
}

export interface WeeklyRecap {
  id: string;
  client_id: string;
  week_start: string;
  payload: WeeklyRecapPayload;
  therapist_summary: string | null;
  dismissed_at: string | null;
  created_at: string;
}

export function useWeeklyRecap(userId?: string | null) {
  const [recap, setRecap] = useState<WeeklyRecap | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('weekly_recaps')
      .select('*')
      .eq('client_id', userId)
      .is('dismissed_at', null)
      .order('week_start', { ascending: false })
      .limit(1)
      .maybeSingle();
    setRecap((data as unknown as WeeklyRecap) ?? null);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const dismiss = useCallback(async () => {
    if (!recap) return;
    await supabase
      .from('weekly_recaps')
      .update({ dismissed_at: new Date().toISOString() })
      .eq('id', recap.id);
    setRecap(null);
  }, [recap]);

  return { recap, loading, dismiss, reload: load };
}
