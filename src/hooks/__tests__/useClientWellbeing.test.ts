import { describe, it, expect } from 'vitest';
import { summariseWellbeing } from '../useClientWellbeing';

const day = 86_400_000;
const now = Date.parse('2026-12-12T12:00:00Z');
const full = { emotional: 6, stress: 4, sleep: 5, functioning: 7, coping: 6 };
const at = (d: number, inputs: unknown = full) => ({ wellbeing_inputs: inputs, created_at: new Date(now - d * day).toISOString() });

describe('summariseWellbeing', () => {
  it('needs one complete set of all five ratings before showing a score', () => {
    expect(summariseWellbeing([at(1, { emotional: 6 })], now).score).toBeNull();
    expect(summariseWellbeing([at(1)], now).score).toBe(60);
  });

  it('ignores incomplete entries in the score but keeps their single ratings', () => {
    const s = summariseWellbeing([at(1), at(2), at(3), at(4, { emotional: 2 })], now);
    expect(s.score).toBe(60);
    expect(s.dimensions.find((d) => d.key === 'emotional')?.value).toBe(50);
  });

  it('reports the change against the week before', () => {
    const lower = { emotional: 4, stress: 6, sleep: 3, functioning: 5, coping: 4 };
    const s = summariseWellbeing([at(1), at(2), at(3), at(8, lower), at(9, lower), at(10, lower)], now);
    expect(s.change).toBeGreaterThan(0);
  });
});
