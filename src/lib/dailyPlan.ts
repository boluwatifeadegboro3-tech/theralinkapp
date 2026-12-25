/** Rules for daily plans: which day someone is on, and filling in their own words. */

export const PLAN_STEPS = ['morning', 'action', 'evening'] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

export interface PlanAnswers { situation?: string; goal?: string; time?: string }
export interface PlanDayRow { day_number: number; done_steps: string[]; evening_note: string | null; first_done_on: string | null }

/** Today as YYYY-MM-DD in the person's own time zone. */
export function localDate(d = new Date()): string {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * The day to show. Days move on one at a time and never more than once a
 * calendar day: once you start a day, the next one opens tomorrow. Missing a
 * day never skips content; you pick up where you left off.
 */
export function currentPlanDay(rows: PlanDayRow[], totalDays: number, today = localDate()): number {
  const started = rows.filter((r) => r.first_done_on).sort((a, b) => b.day_number - a.day_number);
  const last = started[0];
  if (!last) return 1;
  if (last.first_done_on === today) return last.day_number;
  return Math.min(totalDays, last.day_number + 1);
}

/** True once every step of the last day is done. */
export function planFinished(rows: PlanDayRow[], totalDays: number): boolean {
  const last = rows.find((r) => r.day_number === totalDays);
  return !!last && PLAN_STEPS.every((s) => last.done_steps.includes(s));
}

/**
 * Puts the person's own words into a plan sentence. Their words are never
 * sent for translation: the sentence is translated with its {markers} kept,
 * then the words go in. If a translation lost a marker, the English sentence
 * is used so their words are never dropped.
 */
export function fillPlanText(translated: string, english: string, answers: PlanAnswers, defaults: { situation: string; goal: string }, timeLabel: string): string {
  const markers = english.match(/\{(situation|goal|time)\}/g) ?? [];
  const keepsMarkers = markers.every((m) => translated.includes(m));
  const text = keepsMarkers ? translated : english;
  return text
    .replace(/\{situation\}/g, answers.situation?.trim() || defaults.situation)
    .replace(/\{goal\}/g, answers.goal?.trim() || defaults.goal)
    .replace(/\{time\}/g, timeLabel);
}

/** The chosen hour for the morning step, written the way the person's language writes times. */
export function hourLabel(hour: string | undefined, language: string): string {
  const h = Number(hour);
  const d = new Date(2000, 0, 1, Number.isFinite(h) && h >= 0 && h < 24 ? h : 8, 0);
  try {
    return d.toLocaleTimeString(language, { hour: 'numeric', minute: '2-digit' });
  } catch {
    return d.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
  }
}
