// Pure rules for a therapist's "Pause all notifications" switch
// (profiles.therapist_quiet_mode). No imports, so the app's tests can read it.

export type PauseExempt = 'always' | 'safety'

export interface QuietModeState {
  /** "Pause all notifications" is on. */
  paused: boolean
  /** "Safety flags always reach me" is on (the default). */
  safetyOverride: boolean
}

/** Emails about the account itself, or an invitation from a person, are never paused. */
export const NEVER_PAUSED_TEMPLATES = new Set<string>([
  'account-deleted',
  'therapist-application-submitted',
  'therapist-listing-approved',
  'therapist-listing-rejected',
  'early-access-welcome',
  'client-invites-therapist',
])

export function readQuietMode(raw: unknown): QuietModeState {
  const q = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    paused: q.suppress_all_notifications === true,
    safetyOverride: q.risk_flag_override !== false,
  }
}

/** True when this email must be held back because the recipient paused notifications. */
export function heldByQuietMode(
  state: QuietModeState,
  templateName: string,
  exempt?: PauseExempt | null,
): boolean {
  if (!state.paused) return false
  if (NEVER_PAUSED_TEMPLATES.has(templateName)) return false
  if (exempt === 'always') return false
  if (exempt === 'safety' && state.safetyOverride) return false
  return true
}
