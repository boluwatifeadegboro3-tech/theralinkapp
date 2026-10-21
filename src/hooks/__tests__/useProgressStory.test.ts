import { describe, it, expect } from 'vitest';
import { wellbeingScoreFor, applyActivityAndContentSignal } from '@/hooks/useProgressStory';

describe('wellbeingScoreFor', () => {
  it('scores a single check-in instead of requiring 3+', () => {
    expect(wellbeingScoreFor([{ mood_int: 10 }])).toBe(100);
  });

  it('returns null with no check-ins', () => {
    expect(wellbeingScoreFor([])).toBeNull();
  });
});

describe('applyActivityAndContentSignal', () => {
  const noSignal = { foundHelpful: [], memoryFactKinds: [] };

  it('passes through null baseline unchanged', () => {
    expect(applyActivityAndContentSignal(null, noSignal)).toBeNull();
  });

  it('leaves the score untouched with fewer than 2 samples of either signal', () => {
    expect(applyActivityAndContentSignal(50, { foundHelpful: [true], memoryFactKinds: ['win'] })).toBe(50);
  });

  it('nudges up by at most +8 when all rated activity was helpful', () => {
    const score = applyActivityAndContentSignal(50, { foundHelpful: [true, true, true], memoryFactKinds: [] });
    expect(score).toBe(58);
  });

  it('nudges down by at most -8 when all rated activity was not helpful', () => {
    const score = applyActivityAndContentSignal(50, { foundHelpful: [false, false, false], memoryFactKinds: [] });
    expect(score).toBe(42);
  });

  it('nudges by content valence independently of activity', () => {
    const score = applyActivityAndContentSignal(50, { foundHelpful: [], memoryFactKinds: ['win', 'coping', 'win'] });
    expect(score).toBe(58);
  });

  it('ignores unclassified memory-fact kinds', () => {
    const score = applyActivityAndContentSignal(50, { foundHelpful: [], memoryFactKinds: ['person', 'routine'] });
    expect(score).toBe(50);
  });

  it('combines both signals and clamps to [0, 100]', () => {
    const score = applyActivityAndContentSignal(95, {
      foundHelpful: [true, true, true, true],
      memoryFactKinds: ['win', 'win', 'coping'],
    });
    expect(score).toBe(100);
  });

  it('never goes below 0', () => {
    const score = applyActivityAndContentSignal(3, {
      foundHelpful: [false, false],
      memoryFactKinds: ['worry', 'trigger'],
    });
    expect(score).toBe(0);
  });
});
