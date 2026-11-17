import { describe, it, expect, beforeEach } from 'vitest';
import { eveningOptions, isEveningDone, markEveningDone } from '../eveningWindDown';

const ids = (c: Parameters<typeof eveningOptions>[0]) => eveningOptions(c).map((o) => o.id);

describe('evening wind-down', () => {
  beforeEach(() => localStorage.clear());
  it('defaults to sleep first with no check-in', () => expect(ids(null)).toEqual(['sleep', 'worry', 'body']));
  it('leads with a worry note for anxious check-ins', () => expect(ids({ feeling_tags: ['Anxious'] })[0]).toBe('worry'));
  it('leads with body ease for tension', () => expect(ids({ feeling_tags: ['tense'] })[0]).toBe('body'));
  it('leads with a kind pause for low mood', () => expect(ids({ mood_int: 2 })[0]).toBe('compassion'));
  it('always offers exactly three options', () => expect(ids({ stress_int: 9 })).toHaveLength(3));
  it('after midnight still counts as the same evening', () => {
    markEveningDone('u1', new Date(2026, 10, 16, 22));
    expect(isEveningDone('u1', new Date(2026, 10, 17, 2))).toBe(true);
    expect(isEveningDone('u1', new Date(2026, 10, 17, 21))).toBe(false);
  });
});
