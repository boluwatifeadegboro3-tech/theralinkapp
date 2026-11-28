export type SignInFailure = 'credentials' | 'confirmation' | 'rate-limit' | 'network' | 'other';

/** Never label transport/provider errors as an incorrect password. */
export function classifySignInFailure(error: { code?: string; status?: number; name?: string }): SignInFailure {
  if (error.code === 'invalid_credentials') return 'credentials';
  if (error.code === 'email_not_confirmed') return 'confirmation';
  if (error.status === 429 || error.code === 'over_request_rate_limit' || error.code === 'over_email_send_rate_limit') return 'rate-limit';
  if (error.name === 'AuthRetryableFetchError' || error.status === 0 || (error.status !== undefined && error.status >= 500)) return 'network';
  return 'other';
}