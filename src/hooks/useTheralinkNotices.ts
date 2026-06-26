import { useEffect, useMemo, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useDashboardData } from '@/hooks/useDashboardData';

/**
 * Theralink Notices — proactive gentle observations surfaced on the dashboard.
 *
 * Design principles (per product brief):
 *  - High confidence only. Fewer, more meaningful notices.
 *  - Mix of supportive and protective signals — not only "problems".
 *  - Each notice is keyed; once dismissed, it does not re-appear until the
 *    underlying pattern changes (we re-key when the window resets).
 */

export interface TheralinkNotice {
  key: string;
  tone: 'gentle' | 'supportive' | 'protective';
  title: string; // e.g. "I've noticed something…"
  body: string;
  cta?: { label: string; to: string };
}

const DAY = 1000 * 60 * 60 * 24;

function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
}

function isoWeekStart(d = new Date()): string {
  const day = d.getUTCDay();
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - ((day + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

export function useTheralinkNotices(): {
  notice: TheralinkNotice | null;
  loading: boolean;
  dismiss: (key: string) => Promise<void>;
} {
  const { user } = useAuth();
  const { data: dash } = useDashboardData();
  const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      const { data } = await (supabase as any)
        .from('theralink_notices_dismissed')
        .select('notice_key')
        .eq('user_id', user.id);
      if (cancelled) return;
      setDismissedKeys(new Set((data ?? []).map((r: any) => r.notice_key as string)));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const dismiss = useCallback(async (key: string) => {
    if (!user) return;
    setDismissedKeys((s) => new Set(s).add(key));
    await (supabase as any).from('theralink_notices_dismissed').insert({
      user_id: user.id,
      notice_key: key,
    });
  }, [user]);

  const notice = useMemo<TheralinkNotice | null>(() => {
    if (!dash) return null;
    const checkIns = dash.checkIns ?? [];
    const candidates: TheralinkNotice[] = [];
    const week = isoWeekStart();

    // 1. Missed check-ins (3+ days)
    if (checkIns.length > 0) {
      const since = daysAgo(checkIns[0].created_at);
      if (since >= 3) {
        candidates.push({
          key: `missed-${since >= 7 ? '7' : '3'}d-${week}`,
          tone: 'gentle',
          title: "I've noticed something…",
          body: `It's been ${since} days since your last check-in. No pressure — how are you doing today?`,
          cta: { label: 'Quick check-in', to: '/check-in' },
        });
      }
    }

    // 2. Rising stress — high confidence: ≥4 of last 7 with stress >= 7
    const last7 = checkIns.filter((c: any) => daysAgo(c.created_at) <= 7);
    const highStress = last7.filter((c: any) => (c.stress_int ?? 0) >= 7).length;
    if (last7.length >= 5 && highStress >= 4) {
      candidates.push({
        key: `rising-stress-${week}`,
        tone: 'protective',
        title: "I've noticed something…",
        body: `Stress has been high on ${highStress} of your last 7 check-ins. Want to take two minutes to ground?`,
        cta: { label: 'Try a grounding skill', to: '/skills' },
      });
    }

    // 3. Recurring feeling tag — at least 5 mentions in last 10
    const last10 = checkIns.slice(0, 10);
    const tagCounts: Record<string, number> = {};
    for (const c of last10) {
      const tags = (c.feeling_tags ?? []) as string[];
      for (const t of tags) tagCounts[t.toLowerCase()] = (tagCounts[t.toLowerCase()] ?? 0) + 1;
    }
    const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0];
    if (topTag && topTag[1] >= 5) {
      candidates.push({
        key: `recurring-tag-${topTag[0]}-${week}`,
        tone: 'gentle',
        title: "I've noticed something…",
        body: `"${topTag[0]}" has come up a lot recently. Would you like to journal about where that's coming from?`,
        cta: { label: 'Open a journal', to: `/journal/new?prompt=${encodeURIComponent(topTag[0])}` },
      });
    }

    // 4. POSITIVE: improving mood — last 7 avg vs prior 7 avg, ≥ 1 point improvement
    const prior7 = checkIns.filter((c: any) => {
      const d = daysAgo(c.created_at);
      return d > 7 && d <= 14;
    });
    if (last7.length >= 4 && prior7.length >= 4) {
      const a = last7.reduce((s: number, c: any) => s + (c.mood_int ?? 0), 0) / last7.length;
      const b = prior7.reduce((s: number, c: any) => s + (c.mood_int ?? 0), 0) / prior7.length;
      if (a - b >= 1) {
        candidates.push({
          key: `mood-improving-${week}`,
          tone: 'supportive',
          title: "I've noticed something…",
          body: `Your mood has gradually improved over the last two weeks. That's meaningful progress.`,
        });
      }
    }

    // 5. POSITIVE: consistency — check-ins on 5+ of last 7 distinct days
    const distinctDays = new Set(last7.map((c: any) => c.created_at.slice(0, 10))).size;
    if (distinctDays >= 5) {
      candidates.push({
        key: `consistency-${week}`,
        tone: 'supportive',
        title: "I've noticed something…",
        body: `You've checked in on ${distinctDays} of the last 7 days. Showing up like that matters.`,
      });
    }

    // Pick first non-dismissed
    return candidates.find((n) => !dismissedKeys.has(n.key)) ?? null;
  }, [dash, dismissedKeys]);

  return { notice, loading, dismiss };
}
