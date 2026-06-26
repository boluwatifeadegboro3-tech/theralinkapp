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
const SLEEP_TAGS = ['tired', 'exhausted', 'insomnia', 'rumination', 'racing', 'sleep'];

/**
 * Legacy one-line focus hook kept for compatibility. Companion suggestions
 * have been removed — surfaces only check ins, grounding skills, journal,
 * and the evening ritual.
 */
export function useTodaysFocus(): { focus: TodaysFocus | null; loading: boolean } {
  const { user } = useAuth();
  const { data: dash } = useDashboardData();
  const { ids } = useFocusAreas();
  const { data: continuity } = useSessionContinuity(user?.id);
  const [loading] = useState(false);

  const focus = useMemo<TodaysFocus | null>(() => {
    if (dash?.hasRiskFlag) return null;
    if (continuity) return null;

    const journey = resolveFocusJourney(ids);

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
        message: 'A 2-minute check in is the gentlest place to start.',
        cta: 'Start a check in',
        to: '/check-in',
      };
    }

    // Steady state — rotate across grounding skill, journal, and ritual.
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
    ];
    if (!todayCheckIn) {
      pool.push({
        eyebrow: "Today's Focus",
        message: "A quick check in keeps the thread going.",
        cta: 'Start a check in',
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
  }, [dash, ids, continuity, user?.id]);

  return { focus, loading };
}
