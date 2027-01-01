import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { NEEDS, planForNeeds } from '../needs';
import { FOCUS_TOPICS, topicsForFocus } from '../focusTopics';
import { PRACTICE_GROUP_BY_NAME, NEW_PRACTICE_GROUPS } from '../practiceGroups';
import { LIFE_EXPERIENCE_GROUPS, flattenItemIds } from '@/lib/lifeExperiences';
import { isValidAppRoute } from '@/lib/appRoutes';
import { useNeedGroups } from '@/components/tools/useToolSections';

const groups = renderHook(() => useNeedGroups((k: string) => k)).result.current;
const toolIds = new Set(groups.flatMap((g) => g.tools.map((t) => t.id)));
const everyPractice = new Set(NEEDS.flatMap((n) => n.practice ?? []));

describe('needs', () => {
  it('only points at things that exist', () => {
    for (const need of NEEDS.filter((n) => n.id !== 'safe')) {
      expect(need.steps).toHaveLength(2);
      for (const step of need.steps) {
        if (typeof step === 'string') expect(toolIds.has(step), step).toBe(true);
        else expect(isValidAppRoute(step.path), step.path).toBe(true);
      }
      if (!['Emotion Naming', '5-4-3-2-1 Grounding'].includes(need.practice!)) expect(PRACTICE_GROUP_BY_NAME[need.practice!], need.practice).toBeTruthy();
    }
  });

  it('never offers an exercise for staying safe', () => {
    expect(planForNeeds(['safe'], everyPractice)).toBeNull();
  });

  it('starts with the most urgent need and covers every other one ticked', () => {
    const plan = planForNeeds(['say', 'calm', 'alone'], everyPractice)!;
    expect(plan.first).toEqual({ kind: 'tool', id: 'breathing' });
    expect(plan.then).toEqual([{ kind: 'tool', id: 'ask-for-what-you-need' }, { kind: 'tool', id: 'lonely-ease' }]);
  });

  it('always has two more things, even when a practice is missing', () => {
    for (const n of NEEDS.filter((x) => x.id !== 'safe')) expect(planForNeeds([n.id], everyPractice)!.then).toHaveLength(2);
    expect(planForNeeds(['calm', 'say'], new Set())!.then).toHaveLength(2);
  });
});

describe('topics for a focus area', () => {
  const exercises = groups.map((g) => g.id);
  const practices = ['breathing', 'body', 'thoughts', 'feelings', 'people', ...NEW_PRACTICE_GROUPS.map((g) => g.id)];

  it('knows every focus area and only real topics', () => {
    const ids = LIFE_EXPERIENCE_GROUPS.flatMap((g) => g.items.map((i) => i.id));
    expect(Object.keys(FOCUS_TOPICS).sort()).toEqual([...ids].sort());
    for (const [id, topics] of Object.entries(FOCUS_TOPICS)) {
      topics.exercises.forEach((e) => expect(exercises, id).toContain(e));
      topics.practices.forEach((p) => expect(practices, id).toContain(p));
    }
  });

  it('puts the closest topic of each focus area first, without repeats', () => {
    expect(topicsForFocus(['feel_lonely', 'burnt_out', 'work_stressing_me'], 'exercises', exercises)).toEqual(['loneliness', 'running-empty', 'work-study']);
    expect(topicsForFocus([], 'exercises', exercises)).toEqual([]);
  });

  it('still shows Anxious to people who chose anxiety on the old sign-up', () => {
    expect(topicsForFocus(flattenItemIds(['anxiety']), 'exercises', exercises)).toContain('anxious-now');
    expect(topicsForFocus(flattenItemIds(['anxiety', 'stress']), 'exercises', exercises)).toContain('anxious-now');
  });
});
