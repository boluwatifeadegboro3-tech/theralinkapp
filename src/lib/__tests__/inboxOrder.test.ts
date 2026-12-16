import { describe, expect, it } from 'vitest';
import { waitedFor, waitingByConversation } from '@/lib/inboxOrder';

const TH = 'therapist';
const row = (tc: string, sender: string, content: string, at: string) => ({ therapist_client_id: tc, sender_id: sender, content, created_at: at });

describe('therapist inbox order', () => {
  it('marks conversations where the client wrote last, from their first unanswered message', () => {
    const rows = [
      row('a', 'c1', 'Sorry, not urgent!', '2026-12-16T09:00:00Z'),
      row('a', 'c1', 'Is it working?', '2026-12-15T20:00:00Z'),
      row('a', TH, 'See you Tuesday', '2026-12-14T10:00:00Z'),
      row('a', 'c1', 'old question?', '2026-12-13T10:00:00Z'),
      row('b', TH, 'Thanks', '2026-12-16T08:00:00Z'),
      row('b', 'c2', 'Hello', '2026-12-15T08:00:00Z'),
    ];
    expect(waitingByConversation(rows, TH)).toEqual({ a: { since: '2026-12-15T20:00:00Z', question: true } });
  });

  it('says how long in short words', () => {
    const now = Date.parse('2026-12-16T12:00:00Z');
    expect(waitedFor('2026-12-16T11:40:00Z', now)).toBe('20m');
    expect(waitedFor('2026-12-15T16:00:00Z', now)).toBe('20h');
    expect(waitedFor('2026-12-13T12:00:00Z', now)).toBe('3d');
  });
});
