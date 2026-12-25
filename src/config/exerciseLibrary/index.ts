import { GROUPS_A } from './groupsA';
import { GROUPS_B } from './groupsB';
import { GROUPS_C } from './groupsC';
import { GROUPS_D } from './groupsD';
import { GROUPS_E } from './groupsE';
import { MORE_BY_GROUP } from './moreByGroup';
import type { ExerciseGroup, LibraryExercise } from './types';

export type { ExerciseGroup, LibraryExercise } from './types';

/**
 * The written exercise library: Toolkit groups for the wide range of things
 * people bring to therapy. Each group shows as its own circle in Exercises.
 */
export const EXERCISE_GROUPS: ExerciseGroup[] = [...GROUPS_A, ...GROUPS_B, ...GROUPS_C, ...GROUPS_D, ...GROUPS_E]
  .map((g) => ({ ...g, exercises: [...g.exercises, ...(MORE_BY_GROUP[g.id] ?? [])] }));

export const LIBRARY_EXERCISES: Record<string, LibraryExercise & { groupId: string }> = Object.fromEntries(
  EXERCISE_GROUPS.flatMap((g) => g.exercises.map((e) => [e.id, { ...e, groupId: g.id }])),
);

export const EXERCISE_LIBRARY_IDS: string[] = Object.keys(LIBRARY_EXERCISES);

/** The saved tool type for an exercise: its id with underscores. */
export const libraryToolType = (id: string) => `lib_${id.replace(/-/g, '_')}`;

/** The exercise saved under a tool type, if it is one of these. */
export function libraryExerciseForToolType(toolType: string): (LibraryExercise & { groupId: string }) | undefined {
  if (!toolType.startsWith('lib_')) return undefined;
  return LIBRARY_EXERCISES[toolType.slice(4).replace(/_/g, '-')];
}
