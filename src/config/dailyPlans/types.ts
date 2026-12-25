/**
 * A daily plan ("Work on it" on a Library topic): four weeks of small daily
 * steps. Text may use {situation}, {goal} and {time}, filled in from the
 * person's own set-up answers when the day is shown.
 */
export interface DailyPlanDay {
  title: string;
  /** One sentence: why today's step helps. */
  idea: string;
  /** Under two minutes, at the person's chosen time. */
  morning: string;
  /** The main thing to do during the day. */
  action: string;
  /** A short question to answer in the evening. */
  evening: string;
}

export interface DailyPlan {
  /** Library topic id (WELLBEING_AREAS / HUMAN_WELLBEING_MAP). */
  area: string;
  title: string;
  summary: string;
  /** Set-up question 1, with quick choices; the person can also write their own. */
  situationQuestion: string;
  situations: string[];
  /** Set-up question 2. */
  goalQuestion: string;
  goalPlaceholder: string;
  /** Used where a person leaves an answer empty. */
  defaults: { situation: string; goal: string };
  weeks: { title: string; intro: string }[];
  days: DailyPlanDay[];
}

/** One day as [title, idea, morning, action, evening], so long plans stay readable. */
export type DayRow = [string, string, string, string, string];

/** Builds a plan from compact day rows. */
export function makePlan(p: Omit<DailyPlan, 'days'> & { days: DayRow[] }): DailyPlan {
  return { ...p, days: p.days.map(([title, idea, morning, action, evening]) => ({ title, idea, morning, action, evening })) };
}
