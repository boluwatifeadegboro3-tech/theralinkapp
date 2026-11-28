import { describe, expect, it } from 'vitest';
import { classifySignInFailure } from '../signInFailure';

describe('sign-in failures', () => {
  it('identifies rejected credentials', () => expect(classifySignInFailure({ code: 'invalid_credentials', status: 400 })).toBe('credentials'));
  it('keeps unconfirmed email separate from password errors', () => expect(classifySignInFailure({ code: 'email_not_confirmed', status: 400 })).toBe('confirmation'));
  it('identifies throttling instead of blaming the password', () => expect(classifySignInFailure({ status: 429 })).toBe('rate-limit'));
  it('identifies network failures', () => expect(classifySignInFailure({ name: 'AuthRetryableFetchError' })).toBe('network'));
  it('identifies service outages', () => expect(classifySignInFailure({ status: 503 })).toBe('network'));
  it('does not guess credentials for unknown errors', () => expect(classifySignInFailure({ code: 'unexpected_failure' })).toBe('other'));
});