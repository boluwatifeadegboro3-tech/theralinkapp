import { describe, it, expect } from 'vitest';
import { guessLocalCurrency, formatApproxAmount } from '../localCurrency';

describe('local currency guess', () => {
  it('prefers the time zone, then the language region', () => {
    expect(guessLocalCurrency('Africa/Lagos', 'en-US')).toBe('NGN');
    expect(guessLocalCurrency('Europe/London', 'en-GB')).toBe('GBP');
    expect(guessLocalCurrency('America/Chicago', 'en-US')).toBe('USD');
    expect(guessLocalCurrency('Etc/UTC', 'en-KE')).toBe('KES');
    expect(guessLocalCurrency(undefined, 'en')).toBeNull();
  });

  it('rounds estimates so they never look exact', () => {
    expect(formatApproxAmount(98734.12, 'NGN')).toMatch(/98,700/);
    expect(formatApproxAmount(63.4, 'USD')).toMatch(/63/);
    expect(formatApproxAmount(63.4, 'USD')).not.toMatch(/\.4/);
  });
});
