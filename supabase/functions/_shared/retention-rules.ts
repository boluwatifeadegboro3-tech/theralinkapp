// Which inactive accounts are warned, kept or deleted. No imports, so the
// app's tests read the same rules enforce-retention uses. Deleting cannot be
// undone, so anything unclear keeps the account.
export const INACTIVITY_MONTHS = 24
export const GRACE_DAYS = 30

/** The latest sign of life, from the app's own activity record and from sign-ins. */
export function lastSeen(...times: (string | null | undefined)[]): number | null {
  const known = times.map((t) => (t ? new Date(t).getTime() : NaN)).filter((t) => !Number.isNaN(t))
  return known.length ? Math.max(...known) : null
}

/** True when they were last seen more than 24 months ago. Never seen is not proof of being inactive. */
export function isInactive(seen: number | null, now: Date): boolean {
  if (seen === null) return false
  const cutoff = new Date(now)
  cutoff.setMonth(cutoff.getMonth() - INACTIVITY_MONTHS)
  return seen < cutoff.getTime()
}

/** For an account already warned: came back, still in its 30 days, or time to delete. */
export function afterWarning(warnedAt: string, seen: number | null, now: Date): 'keep' | 'wait' | 'delete' {
  if (!isInactive(seen, now)) return 'keep'
  return now.getTime() - new Date(warnedAt).getTime() > GRACE_DAYS * 864e5 ? 'delete' : 'wait'
}
