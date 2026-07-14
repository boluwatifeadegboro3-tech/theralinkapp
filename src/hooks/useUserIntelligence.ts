import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Shared intelligence profile. One canonical read of "who this user is right
 * now" that every AI surface (Today's Focus, Thera chat, greetings, pre-session
 * digests, proactive nudges) consumes instead of re-deriving from raw tables.
 *
 * Populated by the update-intelligence-profile edge function (triggered on
 * check-in save, carrying update, focus completion, and nightly cron).
 */
export interface UserIntelligence {
  user_id: string;

  // Trends
  mood_trend_14d: 'improving' | 'declining' | 'stable' | null;
  stress_trend_14d: 'improving' | 'declining' | 'stable' | null;
  sleep_trend_14d: 'improving' | 'declining' | 'stable' | null;
  mood_delta_7v14: number | null;
  stress_delta_7v14: number | null;
  sleep_delta_3v7: number | null;

  // Averages (last 30d)
  avg_mood_30d: number | null;
  avg_stress_30d: number | null;
  avg_sleep_30d: number | null;
  avg_energy_30d: number | null;

  // Check-in signals
  checkin_streak_days: number;
  last_checkin_at: string | null;
  checkin_count_30d: number;

  // Emotional themes
  dominant_tags_30d: Array<{ tag: string; count: number }>;

  // Focus-plan behavior
  focus_completion_rate_14d: number | null;
  unused_strategies: Array<{ key: string; kind: string; last_used: string }>;

  // Carrying snapshot at aggregation time
  carrying_snapshot: string[];
  custom_focus_snapshot: string[];

  // Meta
  signal_count: number;
  last_rebuilt_at: string | null;
  updated_at: string | null;
}

interface State {
  data: UserIntelligence | null;
  loading: boolean;
  error: string | null;
}

export function useUserIntelligence() {
  const { user } = useAuth();
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    if (!user?.id) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    const { data, error } = await supabase
      .from('user_intelligence_profile' as any)
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      setState({ data: null, loading: false, error: error.message });
      return;
    }
    setState({ data: (data as any) ?? null, loading: false, error: null });
  }, [user?.id]);

  const refresh = useCallback(async () => {
    if (!user?.id) return;
    try {
      await supabase.functions.invoke('update-intelligence-profile', { body: {} });
    } catch (e) {
      console.warn('[useUserIntelligence] refresh failed', e);
    }
    await load();
  }, [user?.id, load]);

  useEffect(() => {
    void load();
  }, [load]);

  // Live sync via Realtime — profile is rewritten by the edge function after
  // any check-in / carrying / focus event, so the client reflects it instantly.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`user_intelligence_profile:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_intelligence_profile',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const row = (payload.new as any) ?? null;
          if (row) setState({ data: row, loading: false, error: null });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return { ...state, reload: load, refresh };
}
