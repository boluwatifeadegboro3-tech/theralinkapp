import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Phase 5 — Insights.
 *
 * Progress answers "how am I changing". Insights answers "what patterns can I see".
 *
 * Rules that this file exists to enforce:
 *  - Nothing is manufactured. Every line is traceable to recorded check-ins.
 *  - Data-volume gates: 1-2 check-ins -> nothing personalised, 3-6 -> simple
 *    descriptions, 7-13 -> early patterns, 14+ -> comparative insights.
 *  - Careful language only ("tends to", "appears alongside") — never causal
 *    or diagnostic.
 *  - A pattern that stops holding simply stops being returned.
 */

export type Confidence = 'early' | 'emerging' | 'consistent';

export type InsightGroup = 'baseline' | 'change' | 'pattern' | 'context' | 'helps';

export interface Insight {
  id: string;
  group: InsightGroup;
  title: string;
  /** One careful sentence. */
  body: string;
  /** "How we know" — the evidence behind the line. */
  evidence: string;
  confidence: Confidence | null;
  basedOn: number;
}

export interface PersonalInsightsData {
  checkInCount: number;
  /** 'none' | 'simple' | 'early' | 'comparative' */
  stage: 'none' | 'simple' | 'early' | 'comparative';
  insights: Insight[];
  firstCheckIn: string | null;
}

export function confidenceLabel(t: TFunction, c: Confidence | null) {
  return c ? t(`dashboard:insightsPage.confidence.${c}`) : t('dashboard:insightsPage.confidence.description');
}

function confidenceFor(n: number): Confidence {
  if (n >= 21) return 'consistent';
  if (n >= 14) return 'emerging';
  return 'early';
}

function avg(nums: number[]) {
  if (!nums.length) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

/** Pearson correlation, or null when there isn't enough paired data. */
function correlate(pairs: [number, number][]): number | null {
  if (pairs.length < 8) return null;
  const xs = pairs.map((p) => p[0]);
  const ys = pairs.map((p) => p[1]);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < pairs.length; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  if (dx === 0 || dy === 0) return null;
  return num / Math.sqrt(dx * dy);
}

function weekdayLabel(t: TFunction, day: number): string {
  return t(`dashboard:insightsPage.weekdays.${day}`);
}

/** Turn a raw category slug like "self_care" into readable text like "self care". */
function humanizeCategory(category: string): string {
  return category.replace(/[_-]+/g, ' ').toLowerCase().trim();
}

export function usePersonalInsights() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation('dashboard');

  return useQuery({
    queryKey: ['personal-insights', user?.id, i18n.language],
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<PersonalInsightsData> => {
      const since = new Date();
      since.setDate(since.getDate() - 120);

      const [checkInsRes, actionsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select(
            'created_at, mood_int, stress_int, energy_level_int, sleep_quality_int, feeling_tags, additional_notes, helped_response',
          )
          .eq('user_id', user!.id)
          .gte('created_at', since.toISOString())
          .order('created_at', { ascending: true }),
        supabase
          .from('focus_recommendations')
          .select('title, category, status, rating, focus_date')
          .eq('user_id', user!.id)
          .gte('focus_date', since.toISOString().slice(0, 10)),
      ]);

      const rows = checkInsRes.data ?? [];
      const actions = actionsRes.data ?? [];
      const n = rows.length;

      const stage: PersonalInsightsData['stage'] =
        n < 3 ? 'none' : n < 7 ? 'simple' : n < 14 ? 'early' : 'comparative';

      const insights: Insight[] = [];
      const firstCheckIn = rows[0]?.created_at ?? null;

      if (stage === 'none') {
        return { checkInCount: n, stage, insights, firstCheckIn };
      }

      const moods = rows.map((r) => r.mood_int).filter((v): v is number => v != null);
      const stresses = rows.map((r) => r.stress_int).filter((v): v is number => v != null);
      const sleeps = rows.map((r) => r.sleep_quality_int).filter((v): v is number => v != null);
      const energies = rows.map((r) => r.energy_level_int).filter((v): v is number => v != null);

      // 1. Personal baseline ---------------------------------------------
      const moodBase = avg(moods);
      if (moodBase != null && moods.length >= 3) {
        insights.push({
          id: 'baseline-mood',
          group: 'baseline',
          title: t('insightsPage.generated.baselineMood.title'),
          body: t('insightsPage.generated.baselineMood.body', { value: moodBase }),
          evidence: t('insightsPage.generated.baselineMood.evidence', { count: moods.length }),
          confidence: null,
          basedOn: moods.length,
        });
      }
      const stressBase = avg(stresses);
      if (stressBase != null && stresses.length >= 3) {
        insights.push({
          id: 'baseline-stress',
          group: 'baseline',
          title: t('insightsPage.generated.baselineStress.title'),
          body: t('insightsPage.generated.baselineStress.body', { value: stressBase }),
          evidence: t('insightsPage.generated.baselineStress.evidence', { count: stresses.length }),
          confidence: null,
          basedOn: stresses.length,
        });
      }
      const sleepBase = avg(sleeps);
      if (sleepBase != null && sleeps.length >= 3) {
        insights.push({
          id: 'baseline-sleep',
          group: 'baseline',
          title: t('insightsPage.generated.baselineSleep.title'),
          body: t('insightsPage.generated.baselineSleep.body', { value: sleepBase }),
          evidence: t('insightsPage.generated.baselineSleep.evidence', { count: sleeps.length }),
          confidence: null,
          basedOn: sleeps.length,
        });
      }

      // 2. Meaningful change (comparative only) ---------------------------
      if (stage === 'comparative') {
        const half = Math.floor(rows.length / 2);
        const earlier = rows.slice(0, half);
        const recent = rows.slice(half);
        const compare = (
          key: 'mood_int' | 'stress_int' | 'energy_level_int' | 'sleep_quality_int',
          metricKey: 'mood' | 'stress' | 'sleep' | 'energy',
          scale: number,
          higherIsBetter: boolean,
        ) => {
          const a = avg(earlier.map((r) => r[key]).filter((v): v is number => v != null));
          const b = avg(recent.map((r) => r[key]).filter((v): v is number => v != null));
          if (a == null || b == null) return;
          const diff = round1(b - a);
          const threshold = scale === 10 ? 0.8 : 0.4;
          if (Math.abs(diff) < threshold) return;
          const better = higherIsBetter ? diff > 0 : diff < 0;
          insights.push({
            id: `change-${key}`,
            group: 'change',
            title: t(`insightsPage.generated.change.${metricKey}.title`),
            body: t(`insightsPage.generated.change.${metricKey}.${better ? 'better' : 'harder'}`, {
              amount: Math.abs(diff),
              scale,
            }),
            evidence: t('insightsPage.generated.change.evidence', {
              recentCount: recent.length,
              earlierCount: earlier.length,
            }),
            confidence: confidenceFor(rows.length),
            basedOn: rows.length,
          });
        };
        compare('mood_int', 'mood', 10, true);
        compare('stress_int', 'stress', 10, false);
        compare('sleep_quality_int', 'sleep', 5, true);
        compare('energy_level_int', 'energy', 5, true);
      }

      // 3. Patterns --------------------------------------------------------
      if (stage !== 'simple') {
        // Weekday stress
        const byDay = new Map<number, number[]>();
        rows.forEach((r) => {
          if (r.stress_int == null || !r.created_at) return;
          const d = new Date(r.created_at).getDay();
          byDay.set(d, [...(byDay.get(d) ?? []), r.stress_int]);
        });
        const dayAverages = [...byDay.entries()]
          .filter(([, v]) => v.length >= 2)
          .map(([d, v]) => ({ day: d, value: avg(v)!, count: v.length }));
        if (dayAverages.length >= 3 && stressBase != null) {
          const worst = dayAverages.reduce((a, b) => (b.value > a.value ? b : a));
          if (worst.value - stressBase >= 1) {
            const dayName = weekdayLabel(t, worst.day);
            insights.push({
              id: 'pattern-weekday-stress',
              group: 'pattern',
              title: t('insightsPage.generated.pattern.weekdayTitle', { day: dayName }),
              body: t('insightsPage.generated.pattern.weekdayBody', {
                day: dayName,
                value: worst.value,
                base: stressBase,
              }),
              evidence: t('insightsPage.generated.pattern.weekdayEvidence', {
                count: worst.count,
                day: dayName,
              }),
              confidence: confidenceFor(rows.length),
              basedOn: rows.length,
            });
          }
        }

        // Sleep <-> mood
        const sleepMood = rows
          .filter((r) => r.sleep_quality_int != null && r.mood_int != null)
          .map((r) => [r.sleep_quality_int as number, r.mood_int as number] as [number, number]);
        const rSleepMood = correlate(sleepMood);
        if (rSleepMood != null && rSleepMood >= 0.35) {
          insights.push({
            id: 'pattern-sleep-mood',
            group: 'pattern',
            title: t('insightsPage.generated.pattern.sleepMoodTitle'),
            body: t('insightsPage.generated.pattern.sleepMoodBody'),
            evidence: t('insightsPage.generated.pattern.sleepMoodEvidence', { count: sleepMood.length }),
            confidence: confidenceFor(sleepMood.length),
            basedOn: sleepMood.length,
          });
        }

        // Stress <-> energy
        const stressEnergy = rows
          .filter((r) => r.stress_int != null && r.energy_level_int != null)
          .map((r) => [r.stress_int as number, r.energy_level_int as number] as [number, number]);
        const rStressEnergy = correlate(stressEnergy);
        if (rStressEnergy != null && rStressEnergy <= -0.35) {
          insights.push({
            id: 'pattern-stress-energy',
            group: 'pattern',
            title: t('insightsPage.generated.pattern.stressEnergyTitle'),
            body: t('insightsPage.generated.pattern.stressEnergyBody'),
            evidence: t('insightsPage.generated.pattern.stressEnergyEvidence', { count: stressEnergy.length }),
            confidence: confidenceFor(stressEnergy.length),
            basedOn: stressEnergy.length,
          });
        }
      }

      // 4. Context — what is often present ---------------------------------
      const tagCounts = new Map<string, number>();
      rows.forEach((r) => {
        (Array.isArray(r.feeling_tags) ? r.feeling_tags : []).forEach((tag: string) => {
          const key = String(tag).trim().toLowerCase();
          if (!key) return;
          tagCounts.set(key, (tagCounts.get(key) ?? 0) + 1);
        });
      });
      const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
      const strongTags = topTags.filter(([, c]) => c >= Math.max(3, Math.ceil(n * 0.25)));
      if (strongTags.length) {
        const list = strongTags.map(([tag]) => tag).join(', ');
        insights.push({
          id: 'context-feelings',
          group: 'context',
          title: t('insightsPage.generated.context.feelingsTitle'),
          body: t(
            strongTags.length > 1
              ? 'insightsPage.generated.context.feelingsBodyMultiple'
              : 'insightsPage.generated.context.feelingsBodySingle',
            { list },
          ),
          evidence:
            strongTags
              .map(([tag, c]) =>
                t('insightsPage.generated.context.feelingsEvidenceItem', { tag, count: c, total: n }),
              )
              .join('; ') + '.',
          confidence: stage === 'simple' ? null : confidenceFor(n),
          basedOn: n,
        });
      }

      const whatHelps = new Map<string, number>();
      rows.forEach((r) => {
        const notes = (r.additional_notes ?? {}) as any;
        const v = notes?.would_help ?? notes?.conversational_checkin_v2?.would_help;
        if (typeof v === 'string' && v.trim()) {
          const key = v.trim().toLowerCase();
          whatHelps.set(key, (whatHelps.get(key) ?? 0) + 1);
        }
      });
      const topWant = [...whatHelps.entries()].sort((a, b) => b[1] - a[1])[0];
      if (topWant && topWant[1] >= 3) {
        insights.push({
          id: 'context-what-you-ask-for',
          group: 'context',
          title: t('insightsPage.generated.context.askTitle'),
          body: t('insightsPage.generated.context.askBody', { answer: topWant[0] }),
          evidence: t('insightsPage.generated.context.askEvidence', { count: topWant[1] }),
          confidence: null,
          basedOn: topWant[1],
        });
      }

      // 5. What helps — learned from action feedback -----------------------
      const helpful = rows.filter((r) => r.helped_response === 'yes').length;
      const answered = rows.filter((r) => r.helped_response != null).length;
      if (answered >= 3) {
        insights.push({
          id: 'helps-checkin-feedback',
          group: 'helps',
          title: t('insightsPage.generated.helps.feedbackTitle'),
          body: t(
            helpful / answered >= 0.5
              ? 'insightsPage.generated.helps.feedbackBodyPositive'
              : 'insightsPage.generated.helps.feedbackBodyMixed',
            { helpful, answered },
          ),
          evidence: t('insightsPage.generated.helps.feedbackEvidence'),
          confidence: confidenceFor(answered),
          basedOn: answered,
        });
      }

      const byCategory = new Map<string, { done: number; total: number }>();
      actions.forEach((a) => {
        const key = (a.category ?? 'other').toLowerCase();
        const entry = byCategory.get(key) ?? { done: 0, total: 0 };
        entry.total += 1;
        if (a.status === 'completed') entry.done += 1;
        byCategory.set(key, entry);
      });
      const bestCategory = [...byCategory.entries()]
        .filter(([, v]) => v.total >= 4)
        .sort((a, b) => b[1].done / b[1].total - a[1].done / a[1].total)[0];
      if (bestCategory && bestCategory[1].done >= 2) {
        const category = humanizeCategory(bestCategory[0]);
        insights.push({
          id: 'helps-category',
          group: 'helps',
          title: t('insightsPage.generated.helps.categoryTitle'),
          body: t('insightsPage.generated.helps.categoryBody', { category }),
          evidence: t('insightsPage.generated.helps.categoryEvidence', {
            done: bestCategory[1].done,
            total: bestCategory[1].total,
            category,
          }),
          confidence: confidenceFor(bestCategory[1].total),
          basedOn: bestCategory[1].total,
        });
      }

      return { checkInCount: n, stage, insights, firstCheckIn };
    },
  });
}

export function groupMeta(t: TFunction): Record<InsightGroup, { label: string; blurb: string }> {
  return {
    baseline: {
      label: t('dashboard:insightsPage.groups.baseline.label'),
      blurb: t('dashboard:insightsPage.groups.baseline.blurb'),
    },
    change: {
      label: t('dashboard:insightsPage.groups.change.label'),
      blurb: t('dashboard:insightsPage.groups.change.blurb'),
    },
    pattern: {
      label: t('dashboard:insightsPage.groups.pattern.label'),
      blurb: t('dashboard:insightsPage.groups.pattern.blurb'),
    },
    context: {
      label: t('dashboard:insightsPage.groups.context.label'),
      blurb: t('dashboard:insightsPage.groups.context.blurb'),
    },
    helps: {
      label: t('dashboard:insightsPage.groups.helps.label'),
      blurb: t('dashboard:insightsPage.groups.helps.blurb'),
    },
  };
}

export const GROUP_ORDER: InsightGroup[] = ['baseline', 'change', 'pattern', 'context', 'helps'];
