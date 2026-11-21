import { describe, it, expect } from 'vitest';
import { buildWeekSnapshot } from '../weekSnapshot';

describe('buildWeekSnapshot', () => {
  it('reports nothing when there are no entries', () => {
    const s = buildWeekSnapshot([], []);
    expect(s.checkInCount).toBe(0);
    expect(s.lowest).toBeNull();
    expect(s.topTools).toEqual([]);
  });
  it('picks the real lowest mood and counts only finished tools, excluding session topics', () => {
    const s = buildWeekSnapshot(
      [{ created_at: '2026-11-17T10:00:00Z', mood_int: 6 }, { created_at: '2026-11-18T10:00:00Z', mood_int: 3 }],
      [
        { tool_type: 'worry_tree', completed_at: 'x', created_at: 'x' },
        { tool_type: 'worry_tree', completed_at: 'x', created_at: 'x' },
        { tool_type: 'sit', completed_at: null, created_at: 'x' },
        { tool_type: 'session_topic', completed_at: 'x', created_at: 'x' },
      ],
    );
    expect(s.lowest?.mood_int).toBe(3);
    expect(s.highest?.mood_int).toBe(6);
    expect(s.topTools).toEqual([{ type: 'worry_tree', count: 2 }]);
  });
});
