import type { DailyPlan } from './types';
import { ANXIETY_PLAN } from './anxiety';
import { LOW_MOOD_PLAN } from './lowMood';
import { SLEEP_PLAN } from './sleep';
import { STRESS_PLAN } from './stress';
import { OVERTHINKING_PLAN } from './overthinking';

export type { DailyPlan, DailyPlanDay } from './types';

/** Daily plans by Library topic id. A topic without one shows no "Work on it" step. */
export const DAILY_PLANS: Record<string, DailyPlan> = Object.fromEntries(
  [ANXIETY_PLAN, LOW_MOOD_PLAN, SLEEP_PLAN, STRESS_PLAN, OVERTHINKING_PLAN].map((p) => [p.area, p]),
);
