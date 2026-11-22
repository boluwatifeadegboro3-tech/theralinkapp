import { describe, it, expect } from 'vitest';
import { billingProfileRows, isValidNpi, EMPTY_BILLING_PROFILE } from '../billingProfile';

describe('billing profile', () => {
  it('accepts a 10-digit NPI or blank, rejects others', () => {
    expect(isValidNpi('1234567890')).toBe(true);
    expect(isValidNpi('')).toBe(true);
    expect(isValidNpi('12345')).toBe(false);
  });
  it('prints only filled fields', () => {
    const rows = billingProfileRows({ ...EMPTY_BILLING_PROFILE, npi: '1234567890', license_number: 'LPC1', license_state: 'TX' });
    expect(rows).toEqual([['NPI', '1234567890'], ['Licence', 'LPC1 · TX']]);
  });
});
