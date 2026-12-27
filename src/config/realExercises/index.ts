import { ANGER_EXERCISES } from './anger';
import { ANXIETY_EXERCISES } from './anxiety';
import { HARD_MEMORY_EXERCISES } from './hardMemories';
import { LONELINESS_EXERCISES } from './loneliness';
import { LOW_MOOD_EXERCISES } from './lowMood';
import { FAMILY_EXERCISES } from './family';
import { GRIEF_EXERCISES } from './grief';
import { OVERTHINKING_EXERCISES } from './overthinking';
import { RELATIONSHIP_EXERCISES } from './relationships';
import { SELF_WORTH_EXERCISES } from './selfWorth';
import { SLEEP_EXERCISES } from './sleep';
import { STRESS_EXERCISES } from './stress';
import { MONEY_EXERCISES } from './money';
import { FEELING_EXERCISES } from './feelings';
import { BODY_HEALTH_EXERCISES } from './bodyHealth';
import { FAMILY_HORMONE_EXERCISES } from './familyHormones';
import { ATTENTION_EXERCISES } from './attention';
import { HABIT_EXERCISES } from './habits';
import { CHANGE_EXERCISES } from './changes';
import { IDENTITY_EXERCISES } from './identity';
import { FAIRNESS_EXERCISES } from './fairness';
import { STEADY_EXERCISES } from './steady';
import { UNSAFE_EXERCISES } from './unsafe';
import { FOUNDATION_EXERCISES } from './foundations';
import type { RealExercise } from './types';

export type { AskStep, RealExercise, Row } from './types';

/** Exercises people carry into real life and come back to, by Toolkit id. */
export const REAL_EXERCISES: Record<string, RealExercise> = Object.fromEntries(
  [...ANXIETY_EXERCISES, ...LOW_MOOD_EXERCISES, ...SLEEP_EXERCISES, ...STRESS_EXERCISES, ...ANGER_EXERCISES, ...RELATIONSHIP_EXERCISES, ...FAMILY_EXERCISES, ...GRIEF_EXERCISES, ...SELF_WORTH_EXERCISES, ...LONELINESS_EXERCISES, ...HARD_MEMORY_EXERCISES, ...OVERTHINKING_EXERCISES, ...MONEY_EXERCISES, ...FEELING_EXERCISES, ...BODY_HEALTH_EXERCISES, ...FAMILY_HORMONE_EXERCISES, ...ATTENTION_EXERCISES, ...HABIT_EXERCISES, ...CHANGE_EXERCISES, ...IDENTITY_EXERCISES, ...FAIRNESS_EXERCISES, ...STEADY_EXERCISES, ...UNSAFE_EXERCISES, ...FOUNDATION_EXERCISES].map((e) => [e.id, e]),
);
