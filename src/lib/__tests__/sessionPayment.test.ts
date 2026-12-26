import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAY_IN_OWN_CURRENCY, mayAccessCharge, verifiedCardPayment, toMinorUnits } from '../../../supabase/functions/_shared/session-payment';

const charge = { id: 'charge-1', therapist_id: 'therapist-1', client_id: 'client-1', amount: 60, currency: 'gbp' };
const session = { metadata: { charge_id: charge.id }, amount_total: 6000, currency: 'gbp', payment_status: 'paid' };

describe('session card payment ownership and confirmation', () => {
  it('allows only the charged client to open Checkout', () => {
    expect(mayAccessCharge(charge, 'client-1', 'checkout')).toBe(true);
    expect(mayAccessCharge(charge, 'therapist-1', 'checkout')).toBe(false);
    expect(mayAccessCharge(charge, 'another-client', 'checkout')).toBe(false);
  });
  it('allows the owning therapist and client, but no outsider, to verify payment', () => {
    expect(mayAccessCharge(charge, 'therapist-1', 'verify')).toBe(true);
    expect(mayAccessCharge(charge, 'client-1', 'verify')).toBe(true);
    expect(mayAccessCharge(charge, 'another-therapist', 'verify')).toBe(false);
  });
  it('requires a paid Stripe session matching the charge, full amount and currency', () => {
    expect(verifiedCardPayment(session, charge)).toBe(true);
    expect(verifiedCardPayment({ ...session, payment_status: 'unpaid' }, charge)).toBe(false);
    expect(verifiedCardPayment({ ...session, amount_total: 5900 }, charge)).toBe(false);
    expect(verifiedCardPayment({ ...session, currency: 'usd' }, charge)).toBe(false);
    expect(verifiedCardPayment({ ...session, metadata: { charge_id: 'another-charge' } }, charge)).toBe(false);
  });
  it('lets Stripe price every session payment in the client\'s own currency', () => {
    expect(PAY_IN_OWN_CURRENCY.adaptive_pricing.enabled).toBe(true);
    for (const name of ['book-paid-session', 'pay-session-charge']) {
      const source = readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
      const created = source.split('checkout.sessions.create(').length - 1;
      expect(created).toBeGreaterThan(0);
      expect(source.split('...PAY_IN_OWN_CURRENCY').length - 1).toBe(created);
    }
  });
  it('uses provider minor units for the stored fee', () => {
    expect(toMinorUnits(60, 'gbp')).toBe(6000);
    expect(toMinorUnits(1200, 'jpy')).toBe(1200);
    expect(toMinorUnits(90000, 'ngn')).toBe(9000000);
    expect(toMinorUnits(25.5, 'kwd')).toBe(25500);
    expect(toMinorUnits(300000, 'ugx')).toBe(30000000);
  });
});