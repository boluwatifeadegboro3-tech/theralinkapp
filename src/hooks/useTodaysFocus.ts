import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useSessionContinuity } from '@/hooks/useSessionContinuity';
import { resolveFocusJourney } from '@/lib/focusJourney';

export interface TodaysFocus {
  eyebrow: string;
  message: string;
  cta: string;
  to: string;
}

const GROUNDING_TAGS = ['overwhelm', 'overwhelmed', 'anxious', 'anxiety', 'panic', 'stressed', 'stress'];
const LOW_TAGS = ['sad', 'low', 'heavy', 'numb', 'down', 'hopeless', 'grief'];
const SLEEP_TAGS = ['tired', 'exhausted', 'insomnia', 'rumination', 'racing', 'sleep'];

/**
 * One-line cascade that answers: "what is the best thing for me to do right now?"
 * Returns null when something more important is already on screen
 * (RiskFlagWarning, SessionContinuityCard) or there is genuinely nothing to say.
 */
export function useTodaysFocus(): { focus: TodaysFocus | null; loading: boolean } {
  const { user } = useAuth();
  const { data: dash } = useDashboardData();
  const { ids } = useFocusAreas();
  const { data: continuity } = useSessionContinuity(user?.id);

  const [unfinished, setUnfinished] = useState<{ toolId: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) { setLoading(false); return; }
      const { data } = await (supabase as any)
        .from('user_tool_entries')
        .select('tool_id, completed_at, created_at')
        .eq('user_id', user.id)
        .is('completed_at', null)
        .order('created_at', { ascending: false })
        .limit(10);
      if (cancelled) return;
      const co = (data ?? []).find((r: any) => String(r.tool_id ?? '').startsWith('co-'));
      setUnfinished(co ? { toolId: String(co.tool_id) } : null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const focus = useMemo<TodaysFocus | null>(() => {
    // Defer to higher-priority surfaces already on the dashboard.
    if (dash?.hasRiskFlag) return null;
    if (continuity) return null;

    const journey = resolveFocusJourney(ids);

    if (unfinished) {
      return {
        eyebrow: "Today's Focus",
        message: 'You have a Companion read open from last time.',
        cta: 'Continue where you left off',
        to: `/companions/${unfinished.toolId}`,
      };
    }

    const checkIns = dash?.checkIns ?? [];
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = checkIns.filter((c: any) => new Date(c.created_at).getTime() >= weekAgo);

    const tagFreq = new Map<string, number>();
    for (const ci of recent) {
      for (const t of (ci.feeling_tags || [])) {
        const k = String(t).toLowerCase();
        tagFreq.set(k, (tagFreq.get(k) || 0) + 1);
      }
    }
    const top = [...tagFreq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

    if (top) {
      if (GROUNDING_TAGS.includes(top)) {
        return {
          eyebrow: "Today's Focus",
          message: "You've been carrying overwhelm lately.",
          cta: 'Continue your grounding journey',
          to: journey.skill.route,
        };
      }
      if (LOW_TAGS.includes(top)) {
        return {
          eyebrow: "Today's Focus",
          message: 'Heaviness has shown up a few times — a short read might help.',
          cta: 'Open a gentle read',
          to: journey.companion.route,
        };
      }
      if (SLEEP_TAGS.includes(top)) {
        return {
          eyebrow: "Today's Focus",
          message: 'Evenings have felt loud this week.',
          cta: "Try tonight's ritual",
          to: '/ritual/evening',
        };
      }
    }

    if (recent.length === 0) {
      return {
        eyebrow: "Today's Focus",
        message: 'A 2-minute check-in is the gentlest place to start.',
        cta: 'Start a check-in',
        to: '/check-in',
      };
    }

    // Steady state — rotate across modalities so this never feels like a Companion ad.
    const todayKey = new Date().toISOString().slice(0, 10);
    const seedSrc = `${user?.id ?? 'anon'}-${todayKey}`;
    let seed = 0;
    for (let i = 0; i < seedSrc.length; i++) seed = (seed * 31 + seedSrc.charCodeAt(i)) >>> 0;
    const hour = new Date().getHours();
    const todayCheckIn = checkIns.some((c: any) => {
      const d = new Date(c.created_at);
      const n = new Date();
      return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
    });

    const pool: TodaysFocus[] = [
      {
        eyebrow: "Today's Focus",
        message: 'A 2-minute reset can shift how the day feels.',
        cta: 'Try a grounding skill',
        to: journey.skill.route,
      },
      {
        eyebrow: "Today's Focus",
        message: 'One line about how today landed is enough.',
        cta: 'Open your journal',
        to: '/journal',
      },
      {
        eyebrow: "Today's Focus",
        message: `Built around ${journey.builtAround}.`,
        cta: journey.companion.label,
        to: journey.companion.route,
      },
    ];
    if (!todayCheckIn) {
      pool.push({
        eyebrow: "Today's Focus",
        message: "A quick check-in keeps the thread going.",
        cta: 'Start a check-in',
        to: '/check-in',
      });
    }
    if (hour >= 17) {
      pool.push({
        eyebrow: "Today's Focus",
        message: 'Evenings settle better with a short ritual.',
        cta: "Try tonight's ritual",
        to: '/ritual/evening',
      });
    }
    return pool[seed % pool.length];
  }, [dash, ids, continuity, unfinished, user?.id]);

  return { focus, loading };
}
