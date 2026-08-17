import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { METRICS, type MetricKey } from '@/lib/scoreMeta';

export type ProgressRange = 'week' | 'month' | 'year';

export const RANGE_DAYS: Record<ProgressRange, number> = {
  week: 7,
  month: 30,
  year: 365,
};

export const RANGE_PREVIOUS_LABEL: Record<ProgressRange, string> = {
  week: 'last week',
  month: 'last month',
  year: 'last year',
};

export interface CheckInPoint {
  date: string; // yyyy-mm-dd (local)
  mood: number | null;
  stress: number | null;
  sleep: number | null;
  energy: number | null;
  createdAt: string;
}

export interface MetricSeries {
  key: MetricKey;
  points: { date: string; value: number }[];
  current: number | null;
  average: number | null;
  previousAverage: number | null;
  delta: number | null;
}

export interface AssessmentSeries {
  key: MetricKey;
  type: string;
  points: { date: string; value: number }[];
  current: number | null;
  previous: number | null;
  delta: number | null;
}

export interface ProgressMetrics {
  hasAnyCheckIn: boolean;
  lastCheckInAt: string | null;
  today: {
    mood: number | null;
    stress: number | null;
    sleep: number | null;
    energy: number | null;
  };
  series: Record<'mood' | 'stress' | 'sleep' | 'energy', MetricSeries>;
  assessments: AssessmentSeries[];
  /** One cell per day in the range, most recent last. */
  grid: { date: string; mood: number | null; checkedIn: boolean }[];
  daysWithCheckIn: number;
  daysInRange: number;
  pattern: string | null;
}

function localDate(d: Date) {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

const ASSESSMENT_MAP: Record<string, MetricKey> = {
  'phq-9': 'phq9',
  phq9: 'phq9',
  'gad-7': 'gad7',
  gad7: 'gad7',
  'who-5': 'who5',
  who5: 'who5',
};

function buildSeries(
  key: 'mood' | 'stress' | 'sleep' | 'energy',
  rows: CheckInPoint[],
  previousRows: CheckInPoint[],
): MetricSeries {
  const points = rows
    .filter((r) => r[key] != null)
    .map((r) => ({ date: r.date, value: r[key] as number }));
  const prevValues = previousRows.map((r) => r[key]).filter((v): v is number => v != null);
  const average = avg(points.map((p) => p.value));
  const previousAverage = avg(prevValues);
  return {
    key,
    points,
    current: points.length ? points[points.length - 1].value : null,
    average,
    previousAverage,
    delta:
      average != null && previousAverage != null
        ? Math.round((average - previousAverage) * 10) / 10
        : null,
  };
}

function detectPattern(rows: CheckInPoint[]): string | null {
  const withMood = rows.filter((r) => r.mood != null);
  if (withMood.length < 10) return null;

  const byDow: number[][] = Array.from({ length: 7 }, () => []);
  withMood.forEach((r) => {
    const d = new Date(`${r.date}T12:00:00`);
    byDow[d.getDay()].push(r.mood as number);
  });
  const names = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  const averages = byDow.map((v) => (v.length >= 2 ? (avg(v) as number) : null));
  const known = averages
    .map((v, i) => ({ v, i }))
    .filter((x): x is { v: number; i: number } => x.v != null);
  if (known.length < 4) return null;

  const overall = avg(known.map((k) => k.v)) as number;
  const lowest = known.reduce((a, b) => (b.v < a.v ? b : a));
  const highest = known.reduce((a, b) => (b.v > a.v ? b : a));

  if (overall - lowest.v >= 0.8) {
    if (highest.v - overall >= 0.5) {
      return `Mood tends to dip on ${names[lowest.i]} and recover by ${names[highest.i].replace(/s$/, 'sday').replace('Sundaysday', 'Sunday')}.`;
    }
    return `Mood tends to dip on ${names[lowest.i]} compared with the rest of your week.`;
  }
  if (highest.v - overall >= 0.8) {
    return `${names[highest.i]} tend to be your steadiest days.`;
  }
  return null;
}

export function useProgressMetrics(range: ProgressRange) {
  const { user } = useAuth();

  return useQuery<ProgressMetrics>({
    queryKey: ['progress-metrics', user?.id, range],
    enabled: !!user?.id,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const days = RANGE_DAYS[range];
      const now = new Date();
      const start = new Date(now);
      start.setDate(start.getDate() - (days - 1));
      start.setHours(0, 0, 0, 0);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - days);

      const { data: rowsRaw } = await supabase
        .from('check_ins')
        .select('created_at, mood_int, stress_int, sleep_quality_int, energy_level_int')
        .eq('user_id', user!.id)
        .gte('created_at', prevStart.toISOString())
        .order('created_at', { ascending: true });

      const all: CheckInPoint[] = (rowsRaw ?? []).map((r: any) => ({
        date: localDate(new Date(r.created_at)),
        mood: r.mood_int ?? null,
        stress: r.stress_int ?? null,
        sleep: r.sleep_quality_int ?? null,
        energy: r.energy_level_int ?? null,
        createdAt: r.created_at,
      }));

      const startKey = localDate(start);
      const current = all.filter((r) => r.date >= startKey);
      const previous = all.filter((r) => r.date < startKey);

      // Latest check-in overall (not limited to the range)
      const { data: lastRow } = await supabase
        .from('check_ins')
        .select('created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const todayKey = localDate(now);
      const todayRows = current.filter((r) => r.date === todayKey);
      const latestToday = todayRows[todayRows.length - 1];

      // Day grid
      const grid: ProgressMetrics['grid'] = [];
      const gridDays = range === 'year' ? 91 : days;
      for (let i = gridDays - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const key = localDate(d);
        const dayRows = current.filter((r) => r.date === key && r.mood != null);
        grid.push({
          date: key,
          mood: dayRows.length ? (avg(dayRows.map((r) => r.mood as number)) as number) : null,
          checkedIn: current.some((r) => r.date === key),
        });
      }

      // Assessments
      const { data: assessRows } = await supabase
        .from('clinical_assessments')
        .select('assessment_type, total_score, created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: true });

      const byType = new Map<MetricKey, { date: string; value: number }[]>();
      (assessRows ?? []).forEach((r: any) => {
        const key = ASSESSMENT_MAP[String(r.assessment_type).toLowerCase()];
        if (!key || r.total_score == null) return;
        const list = byType.get(key) ?? [];
        list.push({ date: localDate(new Date(r.created_at)), value: r.total_score });
        byType.set(key, list);
      });

      const assessments: AssessmentSeries[] = Array.from(byType.entries()).map(([key, points]) => {
        const currentVal = points[points.length - 1]?.value ?? null;
        const previousVal = points.length > 1 ? points[points.length - 2].value : null;
        return {
          key,
          type: METRICS[key].label,
          points: points.slice(-12),
          current: currentVal,
          previous: previousVal,
          delta: currentVal != null && previousVal != null ? currentVal - previousVal : null,
        };
      });

      return {
        hasAnyCheckIn: !!lastRow,
        lastCheckInAt: lastRow?.created_at ?? null,
        today: {
          mood: latestToday?.mood ?? null,
          stress: latestToday?.stress ?? null,
          sleep: latestToday?.sleep ?? null,
          energy: latestToday?.energy ?? null,
        },
        series: {
          mood: buildSeries('mood', current, previous),
          stress: buildSeries('stress', current, previous),
          sleep: buildSeries('sleep', current, previous),
          energy: buildSeries('energy', current, previous),
        },
        assessments,
        grid,
        daysWithCheckIn: grid.filter((g) => g.checkedIn).length,
        daysInRange: grid.length,
        pattern: detectPattern(current),
      };
    },
  });
}
