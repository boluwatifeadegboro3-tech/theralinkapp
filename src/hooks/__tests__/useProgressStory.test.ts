import { describe, it, expect } from 'vitest';
import { wellbeingScoreFor } from '@/hooks/useProgressStory';

describe('wellbeingScoreFor', () => {
  it('scores one complete self-reported check-in', () => {
    expect(wellbeingScoreFor([{ wellbeing_inputs: { emotional: 8, stress: 4, sleep: 7, functioning: 6, coping: 5 } }])).toBe(67);
  });

  it('returns null with no check-ins', () => {
    expect(wellbeingScoreFor([])).toBeNull();
  });
});

describe('score safeguards', () => {
  it('never scores legacy AI-inferred mood or missing dimensions', () => {
    expect(wellbeingScoreFor([{ wellbeing_inputs: { emotional: 10 } }])).toBeNull();
  });
  it('does not increase a score from activity or extracted content', () => {
    const row = { wellbeing_inputs: { emotional: 5, stress: 5, sleep: 5, functioning: 5, coping: 5 }, foundHelpful: [true, true], memoryFactKinds: ['win', 'coping'] };
    expect(wellbeingScoreFor([row])).toBe(50);
  });
});
