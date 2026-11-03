import { useEffect, useMemo, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useDashboardData } from '@/hooks/useDashboardData';

/**
 * Theralink Notices v2 — gentle observations on the home screen.
 *
 * Confidence gating (ALL must hold for a notice to fire):
 *  1. Theme/topic appears in ≥5 separate entries.
 *  2. First→last occurrence spans ≥7 days.
 *  3. Meaningful signal: mood shift, frequency uptick, or escalating language.
 *  4. 48h cooldown after any risk flag or very distressed check in (mood ≤2 / stress ≥9).
 *  5. 24h per-key cooldown (same notice not surfaced again for 24 hours).
 *  6. 24h cooldown after dismissal or completion.
 *  7. Max one notice per user per day.
 *
 * Includes positive templates (calmer after journaling, lighter language, theme fading,
 * consistency uptick) alongside problem-pattern ones.
 */

export type NoticeKind = 'emotional' | 'journaling' | 'moment' | 'positive' | 'consistency';

export interface TheralinkNotice {
  key: string;
  tone: 'gentle' | 'supportive' | 'protective';
  body: string;
  kind: NoticeKind;
  momentId?: string;
}

const DAY = 1000 * 60 * 60 * 24;
const HOUR = 1000 * 60 * 60;

function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
}
function hoursAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / HOUR);
}

/** Turn a raw tag key like "be_heard" into a readable phrase like "being heard". */
function humanizeTag(t: TFunction, tag: string): string {
  const cleaned = tag.replace(/[_-]+/g, ' ').toLowerCase().trim();
  const keys: Record<string, string> = {
    'be heard': 'beHeard',
    'be seen': 'beSeen',
    'let go': 'letGo',
    'slow down': 'slowDown',
    'reach out': 'reachOut',
  };
  const key = keys[cleaned];
  return key ? t(`dashboard:notices.tagPhrases.${key}`) : cleaned;
}

interface SurfacedRow { notice_key: string; surfaced_at: string; }
interface DismissedRow { notice_key: string; dismissed_at: string; }

export function useTheralinkNotices(): {
  notice: TheralinkNotice | null;
  loading: boolean;
  dismiss: (key: string) => Promise<void>;
} {
  const { user } = useAuth();
  const { t } = useTranslation('dashboard');
  const { data: dash } = useDashboardData();
  const [dismissed, setDismissed] = useState<DismissedRow[]>([]);
  const [surfaced, setSurfaced] = useState<SurfacedRow[]>([]);
  const [memoryFacts, setMemoryFacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load cooldown bookkeeping + memory facts.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
    if (!user) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      const since = new Date(Date.now() - 30 * DAY).toISOString();
      const [dRes, sRes, mRes] = await Promise.all([
        (supabase as any)
          .from('theralink_notices_dismissed')
          .select('notice_key, dismissed_at')
          .eq('user_id', user.id),
        (supabase as any)
          .from('theralink_notices_surfaced')
          .select('notice_key, surfaced_at')
          .eq('user_id', user.id)
          .gte('surfaced_at', since),
        (supabase as any)
          .from('user_memory_facts')
          .select('kind, scope, subject, detail, mention_count, importance, last_seen_at, first_seen_at, certainty')
          .eq('user_id', user.id)
          .eq('user_forgotten', false)
          .order('importance', { ascending: false })
          .order('mention_count', { ascending: false })
          .limit(40),
      ]);
      if (cancelled) return;
      setDismissed((dRes.data ?? []) as DismissedRow[]);
      setSurfaced((sRes.data ?? []) as SurfacedRow[]);
      setMemoryFacts((mRes.data ?? []) as any[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);


  const dismiss = useCallback(async (key: string) => {
    if (!user) return;
    const now = new Date().toISOString();
    setDismissed((rows) => [...rows, { notice_key: key, dismissed_at: now }]);
    await (supabase as any).from('theralink_notices_dismissed').insert({
      user_id: user.id,
      notice_key: key,
      dismissed_at: now,
    });
  }, [user]);

  const notice = useMemo<TheralinkNotice | null>(() => {
    if (!dash || !user) return null;
    const checkIns = (dash.checkIns ?? []) as any[];
    if (checkIns.length === 0) return null;

    // ── Cooldown gates ────────────────────────────────────────────────
    // (4) 48h after any risk flag or very distressed check in.
    if (dash.hasRiskFlag) return null;
    const recentDistress = checkIns.some((c) => {
      const h = hoursAgo(c.created_at);
      if (h > 48) return false;
      return (c.mood_int != null && c.mood_int <= 2) || (c.stress_int != null && c.stress_int >= 9);
    });
    if (recentDistress) return null;

    // (7) Max one notice per day — pin to today's already-surfaced key so the
    // card stays visible after we log it (prevents flash-then-disappear).
    const surfacedTodayKey = surfaced.find((s) => hoursAgo(s.surfaced_at) < 24)?.notice_key ?? null;

    // Helpers for per-key cooldowns.
    const surfacedKeyHoursAgo = (key: string): number | null => {
      const hits = surfaced.filter((s) => s.notice_key === key).map((s) => new Date(s.surfaced_at).getTime());
      // eslint-disable-next-line react-hooks/purity -- cooldown check reads wall-clock time by design; this memo only needs to be approximately current and isn't keyed on time (deps are dash/dismissed/surfaced/memoryFacts/user/t)
      return hits.length ? (Date.now() - Math.max(...hits)) / HOUR : null;
    };
    // (6) Dismissal is permanent for this exact pattern signature. The key
    // already encodes the specific pattern (e.g. the tag, or the fact
    // subject), so it only becomes eligible again once the underlying data
    // produces a genuinely different signature (a new key).
    const isDismissed = (key: string): boolean => dismissed.some((d) => d.notice_key === key);
    const passesKeyCooldown = (key: string): boolean => {
      const surf = surfacedKeyHoursAgo(key);
      if (surf !== null && surf < 24) return false; // (5) 24h per-key re-surface cooldown
      if (isDismissed(key)) return false; // (6) permanent per-signature dismissal
      return true;
    };

    // ── Aggregations ──────────────────────────────────────────────────
    const last7 = checkIns.filter((c) => daysAgo(c.created_at) <= 7);
    const prior7 = checkIns.filter((c) => {
      const d = daysAgo(c.created_at);
      return d > 7 && d <= 14;
    });
    const last14 = checkIns.filter((c) => daysAgo(c.created_at) <= 14);

    const avgMood = (rows: any[]) => {
      const xs = rows.map((r) => r.mood_int).filter((n: any) => typeof n === 'number');
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    };

    const candidates: TheralinkNotice[] = [];

    // ── PROBLEM patterns ─────────────────────────────────────────────

    // Recurring theme/tag. ≥5 separate entries, span ≥7 days, with a
    // meaningful signal (rising frequency this week vs last).
    const tagAppearances = new Map<string, string[]>(); // tag → ordered created_at ISOs
    for (const c of checkIns) {
      const tags = (c.feeling_tags ?? []) as string[];
      for (const raw of tags) {
        const t = String(raw).toLowerCase().trim();
        if (!t) continue;
        if (!tagAppearances.has(t)) tagAppearances.set(t, []);
        tagAppearances.get(t)!.push(c.created_at);
      }
    }
    for (const [tag, times] of tagAppearances) {
      if (times.length < 5) continue;
      const sorted = [...times].sort();
      const spanDays = (new Date(sorted[sorted.length - 1]).getTime() - new Date(sorted[0]).getTime()) / DAY;
      if (spanDays < 7) continue;
      const last7Count = times.filter((iso) => daysAgo(iso) <= 7).length;
      const prior7Count = times.filter((iso) => {
        const d = daysAgo(iso);
        return d > 7 && d <= 14;
      }).length;
      const frequencySignal = prior7Count === 0 ? last7Count >= 2 : last7Count / Math.max(prior7Count, 1) >= 1.3;
      if (!frequencySignal) continue;

      const key = `theme-weighing-${tag}`;
      if (!passesKeyCooldown(key)) continue;
      const MOMENT_BY_TAG: Record<string, string> = {
        overwhelm: 'overwhelmed', overwhelmed: 'overwhelmed',
        anxious: 'spiralling', anxiety: 'spiralling', panic: 'spiralling',
        ruminating: 'spiralling', rumination: 'spiralling',
        sad: 'grief', grief: 'grief', loss: 'grief',
        angry: 'anger', irritated: 'anger', anger: 'anger',
        numb: 'faraway', disconnected: 'faraway',
      };
      const momentId = MOMENT_BY_TAG[tag];
      candidates.push({
        key,
        tone: 'gentle',
        body: t('notices.themeWeighing', { tag: humanizeTag(t, tag) }),
        kind: momentId ? 'moment' : 'emotional',
        momentId,
      });
    }

    // Heavier-feeling week. avg mood last 7 vs prior 7 dropped ≥1, with ≥5 check ins in last 7.
    const aMood = avgMood(last7);
    const pMood = avgMood(prior7);
    if (last7.length >= 5 && prior7.length >= 3 && aMood != null && pMood != null && pMood - aMood >= 1) {
      const key = 'week-heavier';
      if (passesKeyCooldown(key)) {
        candidates.push({
          key,
          tone: 'protective',
          body: t('notices.weekHeavier'),
          kind: 'emotional',
        });
      }
    }

    // Night-shift. more check ins after 9pm in last 7 vs prior 7, ≥30% rise, ≥5 entries.
    const nightCount = (rows: any[]) =>
      rows.filter((c) => {
        const h = new Date(c.created_at).getHours();
        return h >= 21 || h < 3;
      }).length;
    const ln = nightCount(last7);
    const pn = nightCount(prior7);
    if (last7.length >= 5 && ln >= 3 && (pn === 0 ? ln >= 3 : ln / Math.max(pn, 1) >= 1.3)) {
      const key = 'night-shift';
      if (passesKeyCooldown(key)) {
        candidates.push({
          key,
          tone: 'gentle',
          body: t('notices.nightShift'),
          kind: 'journaling',
        });
      }
    }

    // ── POSITIVE patterns ────────────────────────────────────────────

    // Calmer after journaling. mood on days with a reflection > non-reflection days, by ≥1, over 14d, with ≥5 reflections.
    const journalDays = last14.filter((c) => typeof c.reflection === 'string' && c.reflection.trim().length > 0);
    const nonJournalDays = last14.filter((c) => !(typeof c.reflection === 'string' && c.reflection.trim().length > 0));
    const aJ = avgMood(journalDays);
    const aN = avgMood(nonJournalDays);
    if (journalDays.length >= 5 && aJ != null && aN != null && aJ - aN >= 1) {
      const key = 'calmer-after-journaling';
      if (passesKeyCooldown(key)) {
        candidates.push({
          key,
          tone: 'supportive',
          body: t('notices.calmerAfterJournaling'),
          kind: 'positive',
        });
      }
    }

    // Consistency uptick. ≥5 distinct check in days this week vs ≤2 last week.
    const distinct = (rows: any[]) => new Set(rows.map((c) => c.created_at.slice(0, 10))).size;
    if (distinct(last7) >= 5 && distinct(prior7) <= 2) {
      const key = 'consistency-uptick';
      if (passesKeyCooldown(key)) {
        candidates.push({
          key,
          tone: 'supportive',
          body: t('notices.consistencyUptick'),
          kind: 'consistency',
        });
      }
    }

    // Lighter language. dominant tag last 7 sits in the "lighter" family while prior 7 sat in the "heavy" family.
    const HEAVY = new Set(['overwhelm','overwhelmed','anxious','anxiety','panic','stressed','stress','sad','low','exhausted','tired','hopeless','numb','angry','irritated']);
    const LIGHT = new Set(['calm','okay','steady','grateful','content','hopeful','relieved','focused','rested','present','grounded']);
    const dominantFamily = (rows: any[]): 'heavy' | 'light' | null => {
      let h = 0, l = 0;
      for (const c of rows) for (const t of (c.feeling_tags ?? [])) {
        const k = String(t).toLowerCase();
        if (HEAVY.has(k)) h++;
        else if (LIGHT.has(k)) l++;
      }
      if (h === 0 && l === 0) return null;
      return h > l ? 'heavy' : 'light';
    };
    if (last7.length >= 5 && prior7.length >= 3 && dominantFamily(prior7) === 'heavy' && dominantFamily(last7) === 'light') {
      const key = 'lighter-language';
      if (passesKeyCooldown(key)) {
        candidates.push({
          key,
          tone: 'supportive',
          body: t('notices.lighterLanguage'),
          kind: 'positive',
        });
      }
    }

    // Theme fading. a tag that had ≥5 mentions in prior 14d drops ≥50% in current 7d.
    for (const [tag, times] of tagAppearances) {
      const prior14Count = times.filter((iso) => {
        const d = daysAgo(iso);
        return d > 7 && d <= 21;
      }).length;
      const last7Count = times.filter((iso) => daysAgo(iso) <= 7).length;
      if (prior14Count >= 5 && last7Count <= Math.floor(prior14Count * 0.5)) {
        const key = `theme-fading-${tag}`;
        if (!passesKeyCooldown(key)) continue;
        candidates.push({
          key,
          tone: 'supportive',
          body: t('notices.themeFading', { tag: humanizeTag(t, tag) }),
          kind: 'positive',
        });
      }
    }

    // ── MEMORY-DRIVEN observations ───────────────────────────────────
    // Recurring person/trigger that Thera has heard about ≥3 times and has
    // come up in the last 10 days. Tone is curious, not diagnostic.
    // eslint-disable-next-line react-hooks/purity -- cooldown check reads wall-clock time by design; this memo only needs to be approximately current and isn't keyed on time (deps are dash/dismissed/surfaced/memoryFacts/user/t)
    const tenDaysAgo = Date.now() - 10 * DAY;
    const recurringFacts = memoryFacts.filter((f) => {
      if (!f?.subject) return false;
      if (!['person', 'trigger', 'situation', 'place'].includes(String(f.kind))) return false;
      if ((f.mention_count ?? 0) < 3) return false;
      const last = f.last_seen_at ? new Date(f.last_seen_at).getTime() : 0;
      return last >= tenDaysAgo;
    });
    for (const fact of recurringFacts.slice(0, 3)) {
      const slug = String(fact.subject).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
      const key = `memory-recurring-${fact.kind}-${slug}`;
      if (!passesKeyCooldown(key)) continue;
      const subj = String(fact.subject).trim();
      const capitalizedSubj = `${subj.charAt(0).toUpperCase()}${subj.slice(1)}`;
      const body = fact.kind === 'person'
        ? t('notices.memoryPerson', { subject: capitalizedSubj })
        : fact.kind === 'place'
          ? t('notices.memoryPlace', { subject: capitalizedSubj })
          : t('notices.memoryOther', { subject: capitalizedSubj });
      candidates.push({
        key,
        tone: 'gentle',
        body,
        kind: 'emotional',
      });
    }

    // If a notice was already surfaced today, keep showing that same one all day.

    if (surfacedTodayKey) {
      return candidates.find((c) => c.key === surfacedTodayKey) ?? null;
    }

    // Surface the first viable candidate.
    return candidates[0] ?? null;
  }, [dash, dismissed, surfaced, memoryFacts, user, t]);

  // Log surfaced so future loads honour the 1-per-day and 7-day per-key cooldowns.
  useEffect(() => {
    if (!user || !notice) return;
    let cancelled = false;
    (async () => {
      // Avoid duplicate inserts if we've already logged this key in the last 24h.
      const already = surfaced.some((s) => s.notice_key === notice.key && hoursAgo(s.surfaced_at) < 24);
      if (already) return;
      await (supabase as any).from('theralink_notices_surfaced').insert({
        user_id: user.id,
        notice_key: notice.key,
      });
      if (cancelled) return;
      setSurfaced((rows) =>
        rows.some((r) => r.notice_key === notice.key && hoursAgo(r.surfaced_at) < 24)
          ? rows
          : [...rows, { notice_key: notice.key, surfaced_at: new Date().toISOString() }]
      );
    })();
    return () => { cancelled = true; };
    // Intentionally omit `surfaced` to avoid retriggering after our own setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notice?.key, user?.id]);

  return { notice, loading, dismiss };
}
