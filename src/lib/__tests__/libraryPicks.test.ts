import { describe, expect, it } from 'vitest';
import { pickLibraryReads } from '@/lib/libraryPicks';

const reasons = { chose: (l: string) => `You chose ${l}`, choseGeneric: 'From your sign-up', moments: 'From your Moments' };

describe('pickLibraryReads', () => {
  it('picks reads from sign-up answers with a short reason', () => {
    const picks = pickLibraryReads({ chosen: [['sleep', 'sleep'], ['anxiety', 'anxiety']], momentCounts: {}, reasons });
    expect(picks.length).toBeGreaterThan(0);
    expect(picks[0].reason).toBe('You chose sleep');
    expect(new Set(picks.map((p) => p.guide.id)).size).toBe(picks.length);
  });

  it('puts Moments used at least twice first, and never uses serious-support answers', () => {
    const picks = pickLibraryReads({ chosen: [['hurt_myself_when_too_much', 'I hurt myself']], momentCounts: { heartbreak: 3, low: 1 }, reasons });
    expect(picks).toHaveLength(1);
    expect(picks[0].reason).toBe('From your Moments');
    expect(picks[0].momentPath).toBe('/moments/heartbreak');
  });

  it('returns nothing without any history', () => {
    expect(pickLibraryReads({ chosen: [], momentCounts: {}, reasons })).toEqual([]);
  });
});

describe('Library picks from recent writing', () => {
  it('puts a read about what they wrote this week first, with that reason', async () => {
    const { pickLibraryReads, writingTopics } = await import('@/lib/libraryPicks');
    expect(writingTopics(['Lay awake again until 3', 'could not sleep at all', 'manager was short with me']).map((t) => t.label)).toEqual(['sleep', 'work']);
    const picks = pickLibraryReads({
      chosen: [],
      momentCounts: {},
      recentWriting: ['Lay awake again, no sleep at all'],
      reasons: { chose: (l) => l, choseGeneric: 'g', moments: 'm', wrote: (l) => `You wrote about ${l} this week` },
    });
    expect(picks[0]?.reason).toBe('You wrote about sleep this week');
  });

  it('never uses writing with crisis words', async () => {
    const { writingTopics } = await import('@/lib/libraryPicks');
    expect(writingTopics(['I want to kill myself, cannot sleep'])).toEqual([]);
  });
});
