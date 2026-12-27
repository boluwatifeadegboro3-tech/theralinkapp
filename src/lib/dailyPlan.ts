/** Rules for daily plans: which day someone is on, and filling in their own words. */
import type { PersonalStep, PlanOutcome, WeekReview } from '../../supabase/functions/_shared/personal-plan';

export const PLAN_STEPS = ['morning', 'action', 'evening'] as const;
export type PlanStep = (typeof PLAN_STEPS)[number];

/** Set-up answers. Plans begun before the story question have `situation` and `time` instead. */
export interface PlanAnswers { story?: string; when?: string; goal?: string; situation?: string; time?: string }

/** The step written for one day, with what the person did to it. */
export interface StoredStep extends PersonalStep {
  /** The day it was written for (YYYY-MM-DD) and the language it is in. */
  date: string;
  language: string;
  /** Written after "Make it easier today", and shown once `eased`. */
  easier?: PersonalStep;
  eased?: boolean;
  /** What they wrote in the step's own box. */
  written?: string;
}
export interface PlanOutline {
  /** What each of the four weeks is about, for this person. */
  weeks?: string[];
  /** The look back at the end of each week, by week number. */
  reviews?: Record<string, WeekReview & { agreed?: boolean }>;
}
export interface PlanDayRow {
  day_number: number; done_steps: string[]; evening_note: string | null; first_done_on: string | null;
  step?: StoredStep | null; outcome?: PlanOutcome | null;
}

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

/** A day is answered once the person said how it went (or, on older plans, ticked everything). */
export function dayAnswered(row: PlanDayRow | undefined): boolean {
  return !!row && (!!row.outcome || PLAN_STEPS.every((s) => row.done_steps.includes(s)));
}

/** True once the last day is answered. */
export function planFinished(rows: PlanDayRow[], totalDays: number): boolean {
  return dayAnswered(rows.find((r) => r.day_number === totalDays));
}

/** The week to look back on before today's step opens, or null. A week nobody answered is not looked back on. */
export function weekToReview(rows: PlanDayRow[], today: number, outline: PlanOutline | null): number | null {
  const week = (today - 1) / 7;
  if (!Number.isInteger(week) || week < 1 || outline?.reviews?.[week]?.agreed) return null;
  if (dayAnswered(rows.find((r) => r.day_number === today))) return null;
  return rows.some((r) => r.day_number > (week - 1) * 7 && r.day_number <= week * 7 && (r.outcome || r.evening_note)) ? week : null;
}

/** Whether a written step still fits: right day and language, unless the person has already used it. */
export function stepIsCurrent(row: PlanDayRow | undefined, date: string, language: string): boolean {
  const step = row?.step;
  if (!row || !step) return false;
  return !!row.outcome || !!step.written || (step.date === date && step.language === language);
}

/** The day after a YYYY-MM-DD date. */
export function dayAfter(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + 1));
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
