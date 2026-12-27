import { invokeFn } from '@/lib/invokeFn';
import type { DailyPlan } from '@/config/dailyPlans/types';
import type { PlanAnswers, PlanDayRow, PlanOutline } from '@/lib/dailyPlan';
import {
  cleanReview, cleanStep, cleanWeeks, planNeedsHelp,
  type PastDay, type PersonalStep, type PlanRequest, type WeekReview,
} from '../../supabase/functions/_shared/personal-plan';

export { PLAN_OUTCOMES, type PersonalStep, type PlanOutcome, type WeekReview } from '../../supabase/functions/_shared/personal-plan';

/** Longer than the function's own limit, so its written answer always wins. */
const PATIENCE_MS = 25000;

/** Marks that AI (or the crisis check) saw someone who needs a person, not a step. */
export const NEEDS_HELP = 'needs-help' as const;
export type PlanAnswer<T> = T | null | typeof NEEDS_HELP;

/** What the person told us at set-up. Plans begun before the story question keep their first answer as the story. */
export const storyOf = (a: PlanAnswers): string => (a.story ?? a.situation ?? '').trim();

export const answersNeedHelp = (a: PlanAnswers): boolean =>
  planNeedsHelp({ story: storyOf(a), when: a.when ?? '', goal: a.goal ?? '', week: '' });

/** True when there is anything of the person's own to write from. */
export const hasOwnWords = (a: PlanAnswers): boolean => !!(storyOf(a) || a.when?.trim() || a.goal?.trim());

interface Ask {
  plan: DailyPlan; answers: PlanAnswers; outline: PlanOutline | null; rows: PlanDayRow[];
  language: string; date: string; day: number;
}

/** The written plan's titles with no {markers}, for AI to follow. English: it is the method, not screen text. */
const plain = (text: string, plan: DailyPlan, a: PlanAnswers) => text
  .replace(/\{situation\}/g, a.situation?.trim() || plan.defaults.situation)
  .replace(/\{goal\}/g, a.goal?.trim() || plan.defaults.goal)
  .replace(/\{time\}/g, 'the start of the day');

export function weekFocus(plan: DailyPlan, outline: PlanOutline | null, week: number): string {
  return outline?.weeks?.[week - 1] || plan.weeks[week - 1].title;
}

function pastDays({ plan, answers, rows, day }: Ask): PastDay[] {
  return rows.filter((r) => r.day_number < day && (r.outcome || r.evening_note)).sort((a, b) => a.day_number - b.day_number).map((r) => ({
    day: r.day_number,
    title: shownStep(r)?.title ?? plain(plan.days[r.day_number - 1]?.title ?? '', plan, answers),
    outcome: r.outcome ?? null,
    note: r.evening_note ?? '',
  }));
}

/** Plan text as it reads for this person when nothing was written for them: the same one-step layout. */
export function writtenStep(plan: DailyPlan, day: number, fill: (text: string) => string): PersonalStep {
  const d = plan.days[day - 1];
  return { title: fill(d.title), why: fill(d.idea), said: '', short: fill(d.idea), when: '', lines: [{ text: fill(d.morning) }, { text: fill(d.action) }] };
}

/** The step a day row is showing: the easier one once the person asked for it. */
export function shownStep(row: PlanDayRow | undefined): PersonalStep | null {
  if (!row?.step) return null;
  return row.step.eased && row.step.easier ? row.step.easier : row.step;
}

async function ask<T>(ctx: Ask, extra: Partial<PlanRequest> & Pick<PlanRequest, 'kind'>, take: (data: Record<string, unknown>) => T | null): Promise<PlanAnswer<T>> {
  const { plan, answers, outline, day } = ctx;
  if (!hasOwnWords(answers)) return null;
  const week = Math.ceil(day / 7);
  const method = plan.days[day - 1];
  const body: PlanRequest = {
    topic: plan.title, story: storyOf(answers), when: answers.when ?? '', goal: answers.goal ?? '',
    language: ctx.language, date: ctx.date, day, week: plain(weekFocus(plan, outline, week), plan, answers),
    weeks: plan.weeks.map((w) => plain(w.title, plan, answers)),
    method: { title: plain(method.title, plan, answers), idea: plain(method.idea, plan, answers), action: plain(method.action, plan, answers) },
    current: { title: '', lines: [] }, past: pastDays(ctx), ...extra,
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const { data } = await Promise.race([
      invokeFn<Record<string, unknown>>('personal-plan', body as unknown as Record<string, unknown>),
      new Promise<{ data: null }>((done) => { timer = setTimeout(() => done({ data: null }), PATIENCE_MS); }),
    ]);
    if (data?.crisis) return NEEDS_HELP;
    return data ? take(data) : null;
  } catch {
    return null; // The written plan always works.
  } finally {
    clearTimeout(timer);
  }
}

const theirWords = (c: Ask) => [storyOf(c.answers), c.answers.goal ?? '', c.answers.when ?? '', ...c.rows.map((r) => r.evening_note ?? '')];

export const askWeeks = (c: Ask): Promise<PlanAnswer<string[]>> => ask(c, { kind: 'outline' }, cleanWeeks);
export const askStep = (c: Ask): Promise<PlanAnswer<PersonalStep>> => ask(c, { kind: 'step' }, (d) => cleanStep(d.step, theirWords(c)));
export const askEasier = (c: Ask, current: PersonalStep): Promise<PlanAnswer<PersonalStep>> =>
  ask(c, { kind: 'easier', current: { title: current.title, lines: current.lines.map((l) => l.text) } }, (d) => cleanStep(d.step, theirWords(c)));
/** The look back on the week that ends on `c.day`, or on the whole plan at its end. */
export const askReview = (c: Ask): Promise<PlanAnswer<WeekReview>> =>
  ask(c, { kind: 'review', past: pastDays({ ...c, day: c.day + 1 }).filter((p) => c.day === 28 || p.day > c.day - 7) }, (d) => cleanReview(d.review));
