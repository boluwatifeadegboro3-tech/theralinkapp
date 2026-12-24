import { describe, it, expect } from 'vitest';
import { acknowledgeCheckIn } from '../checkInAcknowledgement';

describe('acknowledgeCheckIn', () => {
  it('reflects a hard day and the topics the person picked', () => {
    expect(acknowledgeCheckIn(2, ['Work', 'Sleep'])).toBe('That sounds like a really hard day. Thank you for saying so. On your mind: work, sleep.');
  });
  it('never mentions a topic the person did not pick', () => {
    expect(acknowledgeCheckIn(4, ['nothing_specific'])).toBe('Today has been heavy, and it is okay to say that.');
    expect(acknowledgeCheckIn(4, ['Nothing specific'])).toBe('Today has been heavy, and it is okay to say that.');
    expect(acknowledgeCheckIn(6, [])).toBe('An in-between day. Noticing it is enough for now.');
  });
  it('does not call a low day good', () => {
    expect(acknowledgeCheckIn(4, ['Money'])).not.toMatch(/good/i);
    expect(acknowledgeCheckIn(8, ['People'])).toBe('A good day. Worth noticing what it felt like. On your mind: people.');
  });
  it('says nothing when there is no rating', () => {
    expect(acknowledgeCheckIn(null, ['Work'])).toBe('');
  });
});
