/**
 * One rule for every "Join video call" button: it unlocks 10 minutes before
 * the start and stays open until 30 minutes after the booked end, so a
 * session that runs over can still be rejoined.
 */
export const JOIN_OPENS_MINUTES_BEFORE = 10;
export const JOIN_GRACE_MINUTES_AFTER = 30;

export function videoJoinState(
  scheduledFor: string | Date,
  durationMinutes: number,
  now: Date = new Date(),
  status?: string | null,
): { canJoin: boolean; opensInMinutes: number; ended: boolean } {
  const start = new Date(scheduledFor).getTime();
  const opensAt = start - JOIN_OPENS_MINUTES_BEFORE * 60_000;
  const closesAt = start + (durationMinutes || 50) * 60_000 + JOIN_GRACE_MINUTES_AFTER * 60_000;
  const t = now.getTime();
  const ended = t > closesAt || status === 'completed' || status === 'cancelled';
  const canJoin = !ended && (t >= opensAt || status === 'active' || status === 'in_progress');
  return { canJoin, opensInMinutes: Math.max(0, Math.ceil((opensAt - t) / 60_000)), ended };
}
