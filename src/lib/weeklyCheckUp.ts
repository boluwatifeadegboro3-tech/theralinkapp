import { calculateWellbeing, WELLBEING_DIMENSIONS, type WellbeingKey } from '@/lib/wellbeing';

export const WEEKLY_CHECKUP_MODE = 'weekly_checkup';
/** The stored `mode` for a weekly check-up. The database only accepts known
 *  modes, so it saves as a quick check-in and is identified by
 *  `additional_notes.source = WEEKLY_CHECKUP_MODE`. */
export const WEEKLY_CHECKUP_DB_MODE = 'quick';

/**
 * The older mood/stress/sleep columns only accept 1-10 (mood, stress) and 1-5
 * (sleep), while ratings run 0-10. Clamp them so a 0 never blocks a save; the
 * exact ratings always live in `wellbeing_inputs`.
 */
export function legacyRatingColumns(v: { emotional?: number | null; stress?: number | null; sleep?: number | null }) {
  const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));
  return {
    mood_int: typeof v.emotional === 'number' ? clamp(v.emotional, 1, 10) : null,
    stress_int: typeof v.stress === 'number' ? clamp(v.stress, 1, 10) : null,
    sleep_quality_int: typeof v.sleep === 'number' ? clamp(v.sleep / 2, 1, 5) : null,
  };
}
const SNOOZE_KEY = 'tl_weekly_checkup_snooze';
const WEEK = 7 * 86_400_000;

export interface RatedRow { created_at: string | null; wellbeing_inputs: unknown }

/** Due when no complete set of five ratings has been saved in the last 7 days. */
export function isCheckUpDue(rows: RatedRow[], now = Date.now()): boolean {
  return !rows.some((r) => r.created_at && now - Date.parse(r.created_at) < WEEK && calculateWellbeing(r.wellbeing_inputs) !== null);
}

/** The most recent complete score before `before`, for a "since last time" comparison. */
export function previousScore(rows: RatedRow[], before: number): number | null {
  const prior = rows
    .filter((r) => r.created_at && Date.parse(r.created_at) < before && calculateWellbeing(r.wellbeing_inputs) !== null)
    .sort((a, b) => Date.parse(b.created_at as string) - Date.parse(a.created_at as string));
  return prior.length ? calculateWellbeing(prior[0].wellbeing_inputs) : null;
}

/** The area that felt hardest, scored so higher is always easier (stress is reversed). "Okay" (5) is not hard, so it names nothing. */
export function hardestArea(inputs: Partial<Record<WellbeingKey, number | null>>): WellbeingKey | null {
  let worst: { key: WellbeingKey; v: number } | null = null;
  for (const { key } of WELLBEING_DIMENSIONS) {
    const raw = inputs[key];
    if (typeof raw !== 'number') continue;
    const v = key === 'stress' ? 10 - raw : raw;
    if (!worst || v < worst.v) worst = { key, v };
  }
  return worst && worst.v < 5 ? worst.key : null;
}

export function snoozeCheckUp(now = new Date()): void {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  try { localStorage.setItem(SNOOZE_KEY, String(tomorrow)); } catch { /* storage unavailable: the card simply shows again */ }
}

export function isCheckUpSnoozed(now = Date.now()): boolean {
  try { return Number(localStorage.getItem(SNOOZE_KEY) ?? 0) > now; } catch { return false; }
}
