import { useEffect, useState, useCallback } from 'react';
import { channelId } from '@/lib/realtime';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { loadDismissedKeys, recordDismissal } from '@/lib/dismissals';


export interface IntelligenceInsight {
  id: string;
  type: 'pattern' | 'resilience' | 'risk' | 'recommendation';
  summary: string;
  detail?: string;
  route: string;
  dismissible: boolean;
  generated_at: string;
  confidence: number;
  source: string[];
}

export interface PredictiveFlags {
  risk_of_dip: boolean;
  risk_reason: string | null;
  helpful_tools: string[];
  helpful_before_routes: string[];
}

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

  // Intelligence insights
  recent_insights: IntelligenceInsight[];
  dismissed_insight_ids: string[];
  predictive_flags: PredictiveFlags;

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

/**
 * Dismissals are permanent. An insight is matched on a stable signature
 * (type + wording) as well as its raw id, so a regenerated profile that
 * re-derives the same observation under a new id never re-shows it.
 */
export function insightSignature(insight: { id?: string; type?: string; summary?: string }): string {
  const type = String(insight?.type ?? 'insight');
  const summary = String(insight?.summary ?? '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return summary ? `sig:${type}|${summary}` : `sig:${type}|${insight?.id ?? ''}`;
}

export function isRecentlyDismissed(
  entries: string[] | undefined,
  insight: string | { id?: string; type?: string; summary?: string },
): boolean {
  const target = typeof insight === 'string' ? { id: insight } : insight;
  const signature = insightSignature(target);
  return (entries ?? []).some((entry) => {
    const [id] = String(entry).split('::');
    return id === target.id || id === signature;
  });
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
    const row = (data as any) ?? null;
    if (row) {
      // Dismissals live in the durable `dismissals` store: the profile row
      // itself is read-only to the client, so writes there never stuck.
      const serverKeys = await loadDismissedKeys('intelligence');
      const dismissed = [
        ...((row.dismissed_insight_ids ?? []) as string[]),
        ...Array.from(serverKeys),
      ];
      row.dismissed_insight_ids = dismissed;
      row.recent_insights = ((row.recent_insights ?? []) as any[]).filter(
        (i: any) => !isRecentlyDismissed(dismissed, i),
      );
    }
    setState({ data: row, loading: false, error: null });
  }, [user]);





  const refresh = useCallback(async () => {
    if (!user?.id) return;
    try {
      await supabase.functions.invoke('update-intelligence-profile', { body: {} });
    } catch (e) {
      console.warn('[useUserIntelligence] refresh failed', e);
    }
    await load();
  }, [user?.id, load]);

  const dismissInsight = useCallback(
    async (insight: string | IntelligenceInsight) => {
      if (!user?.id) return;
      const target =
        typeof insight === 'string'
          ? ({ id: insight } as Partial<IntelligenceInsight>)
          : insight;
      // Retire both the raw id and the stable signature so a regenerated
      // profile carrying the same observation never re-surfaces it.
      const signature = insightSignature(target as any);
      const current = state.data?.dismissed_insight_ids ?? [];
      const stamp = new Date().toISOString();
      const keys = [target.id, signature].filter(Boolean) as string[];
      const next = [...current];
      for (const key of keys) {
        if (!next.some((entry) => String(entry).split('::')[0] === key)) {
          next.push(`${key}::${stamp}`);
        }
      }
      try {
        // Durable, per-user record. The profile row itself is not writable
        // from the client, which is why dismissals used to reappear.
        for (const key of keys) {
          await recordDismissal('intelligence', key, 'dismissed');
        }
        setState((prev) =>
          prev.data
            ? {
                ...prev,
                data: {
                  ...prev.data,
                  dismissed_insight_ids: next,
                  recent_insights: prev.data.recent_insights.filter(
                    (i) => !isRecentlyDismissed(next, i),
                  ),
                },
              }
            : prev,
        );
      } catch (e) {
        console.warn('[useUserIntelligence] dismiss failed', e);
      }

    },
    [user?.id, state.data?.dismissed_insight_ids],
  );


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, [load]);

  // Live sync via Realtime — profile is rewritten by the edge function after
  // any check-in / carrying / focus event, so the client reflects it instantly.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`user_intelligence_profile:${user.id}-${channelId()}`)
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

  return { ...state, reload: load, refresh, dismissInsight };
}
