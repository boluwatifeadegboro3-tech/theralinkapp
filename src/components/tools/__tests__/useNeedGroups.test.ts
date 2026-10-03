import { describe, it, expect } from 'vitest';
import { useToolSections, useNeedGroups } from '../useToolSections';

// Both are plain functions (no hooks are actually called inside them), so
// they're safe to call directly here with a stub translator.
const t = (key: string) => key;

describe('useNeedGroups keeps every tool from useToolSections, once each', () => {
  it('covers exactly the same set of tool ids, with no duplicates', () => {
    const originalIds = useToolSections(t).flatMap((section) => section.tools.map((tool) => tool.id));
    const groupedIds = useNeedGroups(t).flatMap((group) => group.tools.map((tool) => tool.id));

    expect(groupedIds.length).toBe(originalIds.length);
    expect(new Set(groupedIds).size).toBe(groupedIds.length);
    expect(new Set(groupedIds)).toEqual(new Set(originalIds));
  });

  it('drops no group — every need-based group has at least one tool', () => {
    const groups = useNeedGroups(t);
    for (const group of groups) {
      expect(group.tools.length).toBeGreaterThan(0);
    }
  });
});
