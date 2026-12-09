import { activityName } from '@/lib/activityName';
/**
 * Pure, evidence-only calculations for the Progress page's extra sections.
 * Every function returns null when there isn't enough real data to say
 * something honest — the UI then hides that piece instead of guessing.
 */

export interface AssessmentRow { assessment_type: string; total_score: number; severity: string; created_at: string }
export interface AssessmentTrend { type: string; first: number; latest: number; firstSeverity: string; latestSeverity: string; count: number; change: number; improved: boolean | null; latestDate: string }

// Higher score is better only for these; for PHQ-9, GAD-7, DASS, CORE-10 lower is better.
const HIGHER_IS_BETTER = new Set(['who5', 'ors', 'srs']);
const CLIENT_TYPES = ['phq9', 'gad7', 'who5', 'dass21', 'core10'];

export function assessmentTrends(rows: AssessmentRow[]): AssessmentTrend[] {
  const byType = new Map<string, AssessmentRow[]>();
  for (const r of rows) {
    if (!CLIENT_TYPES.includes(r.assessment_type)) continue;
    const list = byType.get(r.assessment_type) ?? [];
    list.push(r);
    byType.set(r.assessment_type, list);
  }
  return CLIENT_TYPES.filter((t) => byType.has(t)).map((type) => {
    const list = [...byType.get(type)!].sort((a, b) => a.created_at.localeCompare(b.created_at));
    const first = list[0];
    const latest = list[list.length - 1];
    const change = latest.total_score - first.total_score;
    const improved = list.length < 2 || change === 0 ? null : HIGHER_IS_BETTER.has(type) ? change > 0 : change < 0;
    return { type, first: first.total_score, latest: latest.total_score, firstSeverity: first.severity, latestSeverity: latest.severity, count: list.length, change, improved, latestDate: latest.created_at };
  });
}

export interface CheckInRow { created_at: string; mood_int: number | null; sleep_quality_int: number | null }
export interface SleepMoodLink { lowSleepMood: number; goodSleepMood: number; lowCount: number; goodCount: number }

/** Mood on poor-sleep days (1-2 of 5) vs good-sleep days (4-5 of 5). Needs 3+ of each. */
export function sleepMoodLink(rows: CheckInRow[]): SleepMoodLink | null {
  const low: number[] = [];
  const good: number[] = [];
  for (const r of rows) {
    if (typeof r.mood_int !== 'number' || typeof r.sleep_quality_int !== 'number') continue;
    if (r.sleep_quality_int <= 2) low.push(r.mood_int);
    else if (r.sleep_quality_int >= 4) good.push(r.mood_int);
  }
  if (low.length < 3 || good.length < 3) return null;
  const avg = (a: number[]) => Math.round((a.reduce((s, n) => s + n, 0) / a.length) * 10) / 10;
  return { lowSleepMood: avg(low), goodSleepMood: avg(good), lowCount: low.length, goodCount: good.length };
}

export interface BounceBack { earlierDays: number; recentDays: number; episodes: number }

/**
 * After a hard day (mood 3 or below), how many days until mood was back to 6+.
 * Compares the earlier half of those recoveries with the recent half; needs 2+ in each.
 */
export function bounceBack(rows: CheckInRow[]): BounceBack | null {
  const days = new Map<string, number[]>();
  for (const r of rows) {
    if (typeof r.mood_int !== 'number') continue;
    const d = r.created_at.slice(0, 10);
    days.set(d, [...(days.get(d) ?? []), r.mood_int]);
  }
  const daily = [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, m]) => ({ date, mood: Math.min(...m), best: Math.max(...m) }));
  const recoveries: number[] = [];
  let i = 0;
  while (i < daily.length) {
    if (daily[i].mood <= 3) {
      const start = new Date(`${daily[i].date}T00:00:00Z`).getTime();
      const j = daily.findIndex((d, k) => k > i && d.best >= 6);
      if (j === -1) break;
      recoveries.push(Math.round((new Date(`${daily[j].date}T00:00:00Z`).getTime() - start) / 86400000));
      i = j + 1;
    } else i++;
  }
  if (recoveries.length < 4) return null;
  const half = Math.floor(recoveries.length / 2);
  const avg = (a: number[]) => Math.round((a.reduce((s, n) => s + n, 0) / a.length) * 10) / 10;
  return { earlierDays: avg(recoveries.slice(0, half)), recentDays: avg(recoveries.slice(half)), episodes: recoveries.length };
}

export interface CompletionRow { action_title: string; action_source?: string | null; found_helpful: boolean | null; wellbeing_before: number | null; wellbeing_after: number | null }
export interface ActionEfficacy { title: string; uses: number; helpful: number; rated: number; avgLift: number | null }

/** Actions done 2+ times, ranked by how often the person said they helped. */
export function actionEfficacy(rows: CompletionRow[]): ActionEfficacy[] {
  const map = new Map<string, { uses: number; helpful: number; rated: number; lifts: number[] }>();
  for (const r of rows) {
    if (!r.action_title?.trim()) continue;
    const title = activityName(r.action_title, r.action_source);
    const e = map.get(title) ?? { uses: 0, helpful: 0, rated: 0, lifts: [] };
    e.uses++;
    if (r.found_helpful !== null) { e.rated++; if (r.found_helpful) e.helpful++; }
    if (typeof r.wellbeing_before === 'number' && typeof r.wellbeing_after === 'number') e.lifts.push(r.wellbeing_after - r.wellbeing_before);
    map.set(title, e);
  }
  return [...map.entries()]
    .filter(([, e]) => e.uses >= 2 && e.rated >= 1)
    .map(([title, e]) => ({ title, uses: e.uses, helpful: e.helpful, rated: e.rated, avgLift: e.lifts.length >= 2 ? Math.round((e.lifts.reduce((s, n) => s + n, 0) / e.lifts.length) * 10) / 10 : null }))
    .sort((a, b) => b.helpful / b.rated - a.helpful / a.rated || b.uses - a.uses)
    .slice(0, 5);
}

export interface AssignmentRow { status: string; completed_at: string | null }
export function homeworkSummary(rows: AssignmentRow[]): { total: number; done: number } | null {
  if (!rows.length) return null;
  return { total: rows.length, done: rows.filter((r) => r.status === 'completed' || !!r.completed_at).length };
}
