import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Phase 4 — Progress.
 *
 * Eight tracked areas, all normalised onto the same 0-10 "higher is better"
 * scale so a person never has to work out whether a high number is good.
 * Overall wellbeing is expressed as a direction, never a score out of 100.
 */

import type { TFunction } from 'i18next';

export type Timeframe = '7d' | '30d' | '90d' | '6m';

// Canonical timeframe data — day counts never change with language. Labels
// are translated via timeframeMeta(t, key)/timeframeList(t) below, which
// look up dashboard:progress.timeframes.<key>.* by this same key.
const TIMEFRAME_DAYS: Record<Timeframe, number> = { '7d': 7, '30d': 30, '90d': 90, '6m': 182 };
export const TIMEFRAME_KEYS: Timeframe[] = ['7d', '30d', '90d', '6m'];

export interface TimeframeMeta {
  key: Timeframe;
  label: string;
  days: number;
  job: string;
  previousLabel: string;
}

export function timeframeList(t: TFunction): TimeframeMeta[] {
  return TIMEFRAME_KEYS.map((key) => ({
    key,
    days: TIMEFRAME_DAYS[key],
    label: t(`progress.timeframes.${key}.label`),
    job: t(`progress.timeframes.${key}.job`),
    previousLabel: t(`progress.timeframes.${key}.previousLabel`),
  }));
}

export function timeframeMeta(t: TFunction, key: Timeframe): TimeframeMeta {
  return timeframeList(t).find((x) => x.key === key) ?? timeframeList(t)[1];
}

export type AreaKey =
  | 'mood'
  | 'stress'
  | 'energy'
  | 'sleep'
  | 'manageability'
  | 'emotional'
  | 'connection'
  | 'overall';

export type AreaDirection = 'improving' | 'stable' | 'mixed' | 'needs_attention' | 'still_learning';

export interface AreaMeta {
  key: AreaKey;
  label: string;
  /** What this area actually means, in plain English. */
  meaning: string;
  /** Where the number comes from — shown in "How we calculated this". */
  source: string;
}

// Static English fallback — still consumed as-is by useWellbeingGoal.ts,
// WellbeingGoalNew.tsx and WellbeingAreaDetail.tsx (not yet part of this i18n
// pass's scope). New call sites should prefer areaMeta(t, key) below.
export const AREA_META: Record<AreaKey, AreaMeta> = {
  overall: {
    key: 'overall',
    label: 'Overall wellbeing',
    meaning: 'How your whole picture is moving, taking every area together.',
    source: 'The average of every area you logged on each day, compared with the period before.',
  },
  mood: {
    key: 'mood',
    label: 'Mood',
    meaning: 'How you have felt in yourself day to day.',
    source: 'The mood you record in each check-in, on a 1-10 scale.',
  },
  stress: {
    key: 'stress',
    label: 'Stress',
    meaning: 'How much pressure you have been carrying.',
    source: 'Your stress rating, flipped so a higher score always means less stress.',
  },
  energy: {
    key: 'energy',
    label: 'Energy',
    meaning: 'How much you had in the tank.',
    source: 'The 1-5 energy answer in your check-in, scaled to 0-10.',
  },
  sleep: {
    key: 'sleep',
    label: 'Sleep',
    meaning: 'How well you have been sleeping.',
    source: 'The 1-5 sleep answer in your check-in, scaled to 0-10.',
  },
  manageability: {
    key: 'manageability',
    label: 'Manageability',
    meaning: 'Whether what you are carrying feels doable.',
    source: 'Your answer to "how manageable does it feel?" in the check-in.',
  },
  emotional: {
    key: 'emotional',
    label: 'Emotional wellbeing',
    meaning: 'The balance of the feelings you named.',
    source: 'The mix of steadying and difficult feelings you selected in your check-ins.',
  },
  connection: {
    key: 'connection',
    label: 'Connection',
    meaning: 'How connected or alone you have felt.',
    source: 'Feelings you named that relate to being supported, or to being lonely or shut off.',
  },
};

/** Translated per-area label/meaning/source, looked up by the same AreaKey. */
export function areaMeta(t: TFunction, key: AreaKey): AreaMeta {
  return {
    key,
    label: t(`progress.areaMeta.${key}.label`),
    meaning: t(`progress.areaMeta.${key}.meaning`),
    source: t(`progress.areaMeta.${key}.source`),
  };
}

export const AREA_ORDER: AreaKey[] = [
  'mood',
  'stress',
  'energy',
  'sleep',
  'emotional',
];


export interface AreaPoint {
  date: string;
  /** null means "No check-in recorded" for that day. */
  value: number | null;
}

export interface AreaSummary {
  key: AreaKey;
  label: string;
  direction: AreaDirection;
  /** 0-10, higher always better. */
  current: number | null;
  previous: number | null;
  delta: number | null;
  points: AreaPoint[];
  /** How many days in this period had a value for this area. */
  dayCount: number;
  betterDays: number;
  middleDays: number;
  difficultDays: number;
  /** Plain-English sentence about the change. */
  changeText: string;
}

export interface WellbeingAreasData {
  timeframe: Timeframe;
  daysInRange: number;
  checkInCount: number;
  previousCheckInCount: number;
  lowData: boolean;
  hasAnyCheckIn: boolean;
  overall: AreaSummary;
  areas: AreaSummary[];
  byKey: Record<AreaKey, AreaSummary>;
}

const POSITIVE_FEELINGS = [
  'calm', 'content', 'hopeful', 'grateful', 'proud', 'motivated', 'steady', 'relieved',
  'happy', 'peaceful', 'settled', 'focused', 'connected', 'supported', 'safe', 'rested',
];
const NEGATIVE_FEELINGS = [
  'anxious', 'sad', 'angry', 'overwhelmed', 'numb', 'ashamed', 'guilty', 'scared',
  'stressed', 'lonely', 'hopeless', 'exhausted', 'irritable', 'panicky', 'low', 'empty',
  'frustrated', 'restless', 'worried', 'flat',
];
const CONNECTED_WORDS = ['connected', 'supported', 'loved', 'close', 'understood', 'held'];
const DISCONNECTED_WORDS = ['lonely', 'alone', 'isolated', 'disconnected', 'shut off', 'withdrawn', 'unseen'];

const MANAGEABILITY_SCORE: Record<string, number> = {
  'not manageable': 2,
  'hard to manage': 4.5,
  manageable: 7.5,
  'fine right now': 9.5,
};

function localDate(d: Date) {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function avg(nums: number[]): number | null {
  if (!nums.length) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function clamp10(n: number) {
  return Math.max(0, Math.min(10, Math.round(n * 10) / 10));
}

function matches(tags: string[], list: string[]) {
  return tags.filter((t) => list.some((w) => t.toLowerCase().includes(w))).length;
}

/** Pull the 0-10, higher-is-better value for one area out of one check-in row. */
function valueFor(key: AreaKey, row: any): number | null {
  const notes = (row.additional_notes ?? {}) as any;
  const tags: string[] = Array.isArray(row.feeling_tags) ? row.feeling_tags : [];

  switch (key) {
    case 'mood':
      return row.mood_int != null ? clamp10(row.mood_int) : null;
    case 'stress':
      return row.stress_int != null ? clamp10(10 - row.stress_int) : null;
    case 'energy':
      return row.energy_level_int != null ? clamp10(row.energy_level_int * 2) : null;
    case 'sleep':
      return row.sleep_quality_int != null ? clamp10(row.sleep_quality_int * 2) : null;
    case 'manageability': {
      const raw = typeof notes.manageability === 'string' ? notes.manageability.toLowerCase() : null;
      return raw && MANAGEABILITY_SCORE[raw] != null ? MANAGEABILITY_SCORE[raw] : null;
    }
    case 'emotional': {
      if (!tags.length) return null;
      const pos = matches(tags, POSITIVE_FEELINGS);
      const neg = matches(tags, NEGATIVE_FEELINGS);
      if (pos + neg === 0) return null;
      return clamp10(2 + (pos / (pos + neg)) * 7);
    }
    case 'connection': {
      if (!tags.length) return null;
      const yes = matches(tags, CONNECTED_WORDS);
      const no = matches(tags, DISCONNECTED_WORDS);
      if (yes + no === 0) return null;
      return clamp10(2 + (yes / (yes + no)) * 7);
    }
    default:
      return null;
  }
}

function directionFor(
  current: number | null,
  previous: number | null,
  dayCount: number,
  difficultShare: number,
): AreaDirection {
  if (current == null || dayCount < 3) return 'still_learning';
  if (previous == null) return current >= 6 ? 'stable' : 'needs_attention';
  const delta = current - previous;
  if (delta >= 0.5) return current < 4 ? 'mixed' : 'improving';
  if (delta <= -0.5) return 'needs_attention';
  if (current < 4) return 'needs_attention';
  if (difficultShare >= 0.4) return 'mixed';
  return 'stable';
}

function changeSentence(
  t: TFunction,
  label: string,
  direction: AreaDirection,
  delta: number | null,
  previousLabel: string,
): string {
  if (direction === 'still_learning') return t('progress.changeSentence.notEnough');
  if (delta == null) return t('progress.changeSentence.firstPeriod', { area: label.toLowerCase() });
  const abs = Math.abs(Math.round(delta * 10) / 10);
  if (abs < 0.5) return t('progress.changeSentence.aboutTheSame', { previousLabel });
  return delta > 0
    ? t('progress.changeSentence.better', { amount: abs, previousLabel })
    : t('progress.changeSentence.harder', { amount: abs, previousLabel });
}

function buildArea(
  t: TFunction,
  key: AreaKey,
  dayValues: Map<string, number>,
  prevValues: number[],
  dayKeys: string[],
  previousLabel: string,
): AreaSummary {
  const points: AreaPoint[] = dayKeys.map((d) => ({ date: d, value: dayValues.get(d) ?? null }));
  const values = points.map((p) => p.value).filter((v): v is number => v != null);
  const current = avg(values);
  const previous = avg(prevValues);
  const delta = current != null && previous != null ? Math.round((current - previous) * 10) / 10 : null;
  const betterDays = values.filter((v) => v >= 7).length;
  const difficultDays = values.filter((v) => v < 4).length;
  const middleDays = values.length - betterDays - difficultDays;
  const direction = directionFor(
    current,
    previous,
    values.length,
    values.length ? difficultDays / values.length : 0,
  );
  const label = areaMeta(t, key).label;
  return {
    key,
    label,
    direction,
    current,
    previous,
    delta,
    points,
    dayCount: values.length,
    betterDays,
    middleDays,
    difficultDays,
    changeText: changeSentence(t, label, direction, delta, previousLabel),
  };
}

export function useWellbeingAreas(timeframe: Timeframe) {
  const { user } = useAuth();
  const { t } = useTranslation('dashboard');

  return useQuery<WellbeingAreasData>({
    queryKey: ['wellbeing-areas', user?.id, timeframe, t],
    enabled: !!user?.id,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const meta = timeframeMeta(t, timeframe);
      const days = meta.days;
      const now = new Date();
      const start = new Date(now);
      start.setDate(start.getDate() - (days - 1));
      start.setHours(0, 0, 0, 0);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - days);

      const { data: rows } = await supabase
        .from('check_ins')
        .select(
          'created_at, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, additional_notes',
        )
        .eq('user_id', user!.id)
        .gte('created_at', prevStart.toISOString())
        .order('created_at', { ascending: true });

      const { count: totalCount } = await supabase
        .from('check_ins')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id);

      const startKey = localDate(start);
      const all = (rows ?? []).map((r: any) => ({ ...r, day: localDate(new Date(r.created_at)) }));
      const currentRows = all.filter((r) => r.day >= startKey);
      const previousRows = all.filter((r) => r.day < startKey);

      const dayKeys: string[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        dayKeys.push(localDate(d));
      }

      const keys: AreaKey[] = AREA_ORDER;
      const summaries: AreaSummary[] = keys.map((key) => {
        // Average multiple check-ins on the same day into one point.
        const buckets = new Map<string, number[]>();
        currentRows.forEach((r) => {
          const v = valueFor(key, r);
          if (v == null) return;
          const list = buckets.get(r.day) ?? [];
          list.push(v);
          buckets.set(r.day, list);
        });
        const dayValues = new Map<string, number>();
        buckets.forEach((list, day) => dayValues.set(day, avg(list) as number));

        const prevValues = previousRows
          .map((r) => valueFor(key, r))
          .filter((v): v is number => v != null);

        return buildArea(t, key, dayValues, prevValues, dayKeys, meta.previousLabel);
      });

      // Overall: mean of the areas available on each day.
      const overallDayValues = new Map<string, number>();
      dayKeys.forEach((day) => {
        const vals = summaries
          .map((s) => s.points.find((p) => p.date === day)?.value)
          .filter((v): v is number => v != null);
        if (vals.length) overallDayValues.set(day, avg(vals) as number);
      });
      const overallPrev: number[] = [];
      previousRows.forEach((r) => {
        const vals = keys.map((k) => valueFor(k, r)).filter((v): v is number => v != null);
        if (vals.length) overallPrev.push(avg(vals) as number);
      });
      const overall = buildArea(t, 'overall', overallDayValues, overallPrev, dayKeys, meta.previousLabel);

      const byKey = {} as Record<AreaKey, AreaSummary>;
      summaries.forEach((s) => {
        byKey[s.key] = s;
      });
      byKey.overall = overall;

      const checkInCount = currentRows.length;

      return {
        timeframe,
        daysInRange: days,
        checkInCount,
        previousCheckInCount: previousRows.length,
        lowData: checkInCount > 0 && checkInCount < 7,
        hasAnyCheckIn: (totalCount ?? 0) > 0,
        overall,
        areas: summaries,
        byKey,
      };
    },
  });
}

export function directionLabel(t: TFunction, d: AreaDirection): string {
  switch (d) {
    case 'improving':
      return t('progress.direction.improving');
    case 'stable':
      return t('progress.direction.stable');
    case 'mixed':
      return t('progress.direction.mixed');
    case 'needs_attention':
      return t('progress.direction.needsAttention');
    default:
      return t('progress.direction.stillLearning');
  }
}

export function directionGroup(d: AreaDirection): 'improving' | 'stable' | 'attention' {
  if (d === 'improving') return 'improving';
  if (d === 'needs_attention') return 'attention';
  return 'stable';
}

export function directionStyle(d: AreaDirection) {
  const group = directionGroup(d);
  if (group === 'improving') return { background: '#eef6f1', border: '1px solid #c8e0d4', color: '#2d4a3e' };
  if (group === 'attention') return { background: '#fbf3f0', border: '1px solid #f0d9cd', color: '#a8563f' };
  return { background: 'hsl(var(--cream))', border: '1px solid #ece9e0', color: '#1a1a14' };
}
