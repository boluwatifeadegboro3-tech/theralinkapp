import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useSessionContinuity } from '@/hooks/useSessionContinuity';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';
import { resolveFocusJourney } from '@/lib/focusJourney';

export interface BestNextStep {
  eyebrow: string;
  message: string;
  cta: string;
  to: string;
  source:
    | 'session'
    | 'onboarding'
    | 'unfinished-companion'
    | 'tag'
    | 'no-checkin'
    | 'no-journal'
    | 'evening'
    | 'steady';
}

const GROUNDING_TAGS = ['overwhelm', 'overwhelmed', 'anxious', 'anxiety', 'panic', 'stressed', 'stress'];
const LOW_TAGS = ['sad', 'low', 'heavy', 'numb', 'down', 'hopeless', 'grief'];
const SLEEP_TAGS = ['tired', 'exhausted', 'insomnia', 'rumination', 'racing', 'sleep'];

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatSessionWhen(iso: string): string {
  const when = new Date(iso);
  const now = new Date();
  const time = when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (isSameDay(when, now)) return `today at ${time}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(when, tomorrow)) return `tomorrow at ${time}`;
  return when.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
}

/**
 * Single source of truth for the dashboard's primary "what should I do right
 * now?" card. Suppressed when a higher-priority surface (risk flag) is on screen.
 */
export function useBestNextStep(): { step: BestNextStep | null; loading: boolean } {
  const { user } = useAuth();
  const { data: dash } = useDashboardData();
  const { ids } = useFocusAreas();
  const { data: continuity } = useSessionContinuity(user?.id);
  const checklist = useFirstDayChecklist();

  const [unfinished, setUnfinished] = useState<{ toolId: string } | null>(null);
  const [lastJournalAt, setLastJournalAt] = useState<Date | null>(null);
  const [eveningRitualToday, setEveningRitualToday] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) { setLoading(false); return; }
      const sb = supabase as any;
      const [openTools, journalRows, ritualRows] = await Promise.all([
        sb.from('user_tool_entries')
          .select('tool_id, completed_at, created_at')
          .eq('user_id', user.id)
          .is('completed_at', null)
          .order('created_at', { ascending: false })
          .limit(10),
        sb.from('check_ins')
          .select('created_at, reflection_text, free_text')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),
        sb.from('user_tool_entries')
          .select('tool_id, completed_at')
          .eq('user_id', user.id)
          .eq('tool_id', 'evening-ritual')
          .not('completed_at', 'is', null)
          .order('completed_at', { ascending: false })
          .limit(1),
      ]);
      if (cancelled) return;
      const co = (openTools?.data ?? []).find((r: any) => String(r.tool_id ?? '').startsWith('co-'));
      setUnfinished(co ? { toolId: String(co.tool_id) } : null);
      const lastJ = (journalRows?.data ?? []).find(
        (r: any) => (r.reflection_text && String(r.reflection_text).trim()) || (r.free_text && String(r.free_text).trim()),
      );
      setLastJournalAt(lastJ ? new Date(lastJ.created_at) : null);
      const ritual = ritualRows?.data?.[0];
      setEveningRitualToday(!!ritual && isSameDay(new Date(ritual.completed_at), new Date()));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const step = useMemo<BestNextStep | null>(() => {
    if (dash?.hasRiskFlag) return null;
    const journey = resolveFocusJourney(ids);

    // 2. Session within 24h
    if (continuity) {
      const who = continuity.therapistName ? `with ${continuity.therapistName} ` : '';
      return {
        eyebrow: 'Up next',
        message: `Your session ${who}is ${formatSessionWhen(continuity.scheduledFor)}.`,
        cta: 'Prepare for your session',
        to: '/sessions/prep',
        source: 'session',
      };
    }

    // 3. Onboarding incomplete
    if (!checklist.loading && !checklist.dismissed && checklist.completed < checklist.total) {
      const next = checklist.items.find((i) => !i.done);
      if (next) {
        return {
          eyebrow: 'Finish setting up your space',
          message: next.description,
          cta: next.label,
          to: next.to,
          source: 'onboarding',
        };
      }
    }

    // 4. Unfinished Companion
    if (unfinished) {
      return {
        eyebrow: 'Pick up where you left off',
        message: 'You have a Companion read open from last time.',
        cta: 'Continue where you left off',
        to: `/companions/${unfinished.toolId}`,
        source: 'unfinished-companion',
      };
    }

    // 5. Tag-driven from last 48h
    const checkIns = dash?.checkIns ?? [];
    const since = Date.now() - 48 * 60 * 60 * 1000;
    const recent = checkIns.filter((c: any) => new Date(c.created_at).getTime() >= since);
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
          eyebrow: 'For you today',
          message: "You've been carrying overwhelm lately.",
          cta: 'Continue your grounding journey',
          to: journey.skill.route,
          source: 'tag',
        };
      }
      if (LOW_TAGS.includes(top)) {
        return {
          eyebrow: 'For you today',
          message: 'Heaviness has shown up a few times — a short read might help.',
          cta: 'Open a gentle read',
          to: journey.companion.route,
          source: 'tag',
        };
      }
      if (SLEEP_TAGS.includes(top)) {
        return {
          eyebrow: 'For you today',
          message: 'Evenings have felt loud this week.',
          cta: "Try tonight's ritual",
          to: '/ritual/evening',
          source: 'tag',
        };
      }
    }

    // 6. No check-in today
    const todayCheckIn = checkIns.some((c: any) => isSameDay(new Date(c.created_at), new Date()));
    if (!todayCheckIn) {
      return {
        eyebrow: 'Start here',
        message: 'A 2-minute check-in is the gentlest place to start.',
        cta: 'Start a check-in',
        to: '/check-in',
        source: 'no-checkin',
      };
    }

    // 7. No journal in 5+ days
    const fiveDaysAgo = Date.now() - 5 * 24 * 60 * 60 * 1000;
    if (!lastJournalAt || lastJournalAt.getTime() < fiveDaysAgo) {
      return {
        eyebrow: 'For you today',
        message: "It's been a while since you wrote something down.",
        cta: 'Open your journal',
        to: '/journal?compose=1',
        source: 'no-journal',
      };
    }

    // 8. Evening + ritual not done today
    const hour = new Date().getHours();
    if (hour >= 17 && !eveningRitualToday) {
      return {
        eyebrow: 'Tonight',
        message: 'Evenings settle better with a short ritual.',
        cta: "Try tonight's ritual",
        to: '/ritual/evening',
        source: 'evening',
      };
    }

    // 9. Steady state — daily rotation across modalities
    const todayKey = new Date().toISOString().slice(0, 10);
    const seedSrc = `${user?.id ?? 'anon'}-${todayKey}`;
    let seed = 0;
    for (let i = 0; i < seedSrc.length; i++) seed = (seed * 31 + seedSrc.charCodeAt(i)) >>> 0;
    const pool: BestNextStep[] = [
      {
        eyebrow: 'For you today',
        message: 'A 2-minute reset can shift how the day feels.',
        cta: 'Try a grounding skill',
        to: journey.skill.route,
        source: 'steady',
      },
      {
        eyebrow: 'For you today',
        message: 'One line about how today landed is enough.',
        cta: 'Open your journal',
        to: '/journal?compose=1',
        source: 'steady',
      },
      {
        eyebrow: 'For you today',
        message: `Built around ${journey.builtAround}.`,
        cta: journey.companion.label,
        to: journey.companion.route,
        source: 'steady',
      },
    ];
    return pool[seed % pool.length];
  }, [dash, ids, continuity, checklist.loading, checklist.dismissed, checklist.completed, checklist.total, checklist.items, unfinished, lastJournalAt, eveningRitualToday, user?.id]);

  return { step, loading: loading || checklist.loading };
}
