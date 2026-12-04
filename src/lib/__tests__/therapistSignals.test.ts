import { describe, it, expect } from 'vitest';
import { buildClientSignals } from '../therapistSignals';

const now = new Date('2026-12-03T12:00:00Z');
const day = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

describe('therapist signals from shared data', () => {
  it('spots a lower mood, hard days, high stress and a safety flag, most urgent first', () => {
    const checkIns = [
      { user_id: 'c', created_at: day(1), mood_int: 3, stress_int: 8 },
      { user_id: 'c', created_at: day(2), mood_int: 2, stress_int: 8 },
      { user_id: 'c', created_at: day(9), mood_int: 6, stress_int: 4 },
      { user_id: 'c', created_at: day(10), mood_int: 6, stress_int: 4 },
    ];
    const s = buildClientSignals('c', checkIns, [], [{ user_id: 'c' }], now);
    expect(s.map((x) => x.key)).toEqual(['risk', 'mood-down', 'hard-days', 'stress']);
    expect(s[1].detail).toBe('Average 2.5 out of 10, down from 6.0 the week before.');
  });

  it('notices a client going quiet and homework progress', () => {
    const s = buildClientSignals('c', [{ user_id: 'c', created_at: day(9), mood_int: 6, stress_int: 3 }], [
      { client_id: 'c', status: 'assigned', due_date: day(1), completed_at: null },
      { client_id: 'c', status: 'completed', due_date: null, completed_at: day(2) },
    ], [], now);
    expect(s.map((x) => x.key)).toEqual(['quiet', 'overdue', 'done']);
  });

  it('says nothing about other clients or when nothing is shared', () => {
    expect(buildClientSignals('c', [{ user_id: 'other', created_at: day(1), mood_int: 1, stress_int: 9 }], [], [], now)).toEqual([]);
  });
});
