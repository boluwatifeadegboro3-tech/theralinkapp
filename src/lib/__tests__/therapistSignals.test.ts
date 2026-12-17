import { describe, it, expect } from 'vitest';
import { buildClientSignals } from '../therapistSignals';

const now = new Date('2026-12-03T12:00:00Z');
const day = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

describe('therapist signals from shared data', () => {
  it('raises a safety flag but never a mood or stress signal', () => {
    const checkIns = [
      { user_id: 'c', created_at: day(1) },
      { user_id: 'c', created_at: day(2) },
      { user_id: 'c', created_at: day(9) },
      { user_id: 'c', created_at: day(10) },
    ];
    const s = buildClientSignals('c', checkIns, [], [{ user_id: 'c' }], now);
    expect(s.map((x) => x.key)).toEqual(['risk']);
  });

  it('notices a client going quiet and homework progress', () => {
    const s = buildClientSignals('c', [{ user_id: 'c', created_at: day(9) }], [
      { client_id: 'c', status: 'assigned', due_date: day(1), completed_at: null },
      { client_id: 'c', status: 'completed', due_date: null, completed_at: day(2) },
    ], [], now);
    expect(s.map((x) => x.key)).toEqual(['quiet', 'overdue', 'done']);
  });

  it('says nothing about other clients or when nothing is shared', () => {
    expect(buildClientSignals('c', [{ user_id: 'other', created_at: day(1) }], [], [], now)).toEqual([]);
  });
});
