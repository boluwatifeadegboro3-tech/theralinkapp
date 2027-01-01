import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { ALSO_IN_TOPIC, useToolSections, useNeedGroups } from '../useToolSections';

const t = (key: string) => key;

describe('useNeedGroups keeps every tool from useToolSections, once each', () => {
  it('covers exactly the same set of tool ids, with no duplicates', () => {
    const originalIds = renderHook(() => useToolSections(t)).result.current.flatMap((section) => section.tools.map((tool) => tool.id));
    const groupedIds = renderHook(() => useNeedGroups(t)).result.current
      .flatMap((group) => group.tools.map((tool) => tool.id).filter((id) => !ALSO_IN_TOPIC[group.id]?.includes(id)));

    expect(groupedIds.length).toBe(originalIds.length);
    expect(new Set(groupedIds).size).toBe(groupedIds.length);
    expect(new Set(groupedIds)).toEqual(new Set(originalIds));
  });

  it('drops no group — every need-based group has at least one tool', () => {
    const groups = renderHook(() => useNeedGroups(t)).result.current;
    for (const group of groups) {
      expect(group.tools.length).toBeGreaterThan(0);
    }
  });

  it('shows the written exercise library as its own topics', () => {
    const groups = renderHook(() => useNeedGroups(t)).result.current;
    expect(groups.find((g) => g.id === 'grief-loss')?.tools.map((tool) => tool.id)).toEqual(expect.arrayContaining(['grief-wave-plan', 'before-goodbye', 'letter-someone-you-miss']));
    expect(groups.length).toBeGreaterThan(30);
  });
});
