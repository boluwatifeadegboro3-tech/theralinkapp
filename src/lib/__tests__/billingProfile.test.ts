import { describe, it, expect } from 'vitest';
import { billingProfileRows, EMPTY_BILLING_PROFILE } from '../billingProfile';

describe('billing profile', () => {
  it('prints only filled fields', () => {
    const rows = billingProfileRows({ ...EMPTY_BILLING_PROFILE, license_number: 'LPC1', license_state: 'TX' });
    expect(rows).toEqual([['Licence', 'LPC1 · TX']]);
  });
});
