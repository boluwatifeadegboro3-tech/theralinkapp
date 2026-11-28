// Session cancellation refund policy (shared by functions and tests).
// Therapist cancels: always full refund. Client cancels 24h+ ahead: full refund.
// Client cancels under 24h (or no-show): fee kept, therapist may refund manually.
export const FREE_CANCELLATION_HOURS = 24;
export type Canceller = 'therapist' | 'client';
export function shouldAutoRefund(by: Canceller, sessionStart: Date, now: Date = new Date()): boolean {
  if (by === 'therapist') return true;
  return sessionStart.getTime() - now.getTime() >= FREE_CANCELLATION_HOURS * 3600_000;
}
