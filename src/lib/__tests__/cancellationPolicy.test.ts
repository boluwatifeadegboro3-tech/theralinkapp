import { describe, it, expect } from 'vitest';
import { shouldAutoRefund } from '../cancellationPolicy';
const now = new Date('2026-12-01T12:00:00Z');
const inHours = (h: number) => new Date(now.getTime() + h * 3600_000);
describe('cancellation refund policy', () => {
  it('refunds the client when they cancel 24 hours or more ahead', () => {
    expect(shouldAutoRefund('client', inHours(24), now)).toBe(true);
  });
  it('keeps the fee when the client cancels under 24 hours ahead', () => {
    expect(shouldAutoRefund('client', inHours(23.5), now)).toBe(false);
  });
  it('always refunds when the therapist cancels, even last minute', () => {
    expect(shouldAutoRefund('therapist', inHours(1), now)).toBe(true);
  });
});
