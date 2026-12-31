/** Reasons join_organization_via_invite gives, in its own words, so they can be translated. */
const SERVER_REASONS = [
  'Invalid or expired invite code',
  'No available seats. Please contact the administrator.',
  'You already belong to an organization',
  'Organization does not have a valid license',
];
const UNKNOWN_REASON = 'Unable to join. Please check your code and try again.';

/** Pass the result to say(). */
export function whyNotJoined(error: unknown): string {
  const reason = typeof error === 'object' && error && 'message' in error ? String(error.message) : '';
  return SERVER_REASONS.includes(reason) ? reason : UNKNOWN_REASON;
}
