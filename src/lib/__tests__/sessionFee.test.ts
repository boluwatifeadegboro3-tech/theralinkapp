import { describe, expect, it } from 'vitest';
import { bookingNeedsPayment, chargeableFee, parseSessionFeeInput, sessionBookingAllowed } from '../sessionFee';

describe('saved session fee', () => {
  it('requires payment before booking when a fee is saved', () => {
    expect(bookingNeedsPayment({ amount: 60, currency: 'gbp' })).toBe(true);
  });

  it('does not request payment but blocks booking when no fee is saved', () => {
    expect(bookingNeedsPayment(null)).toBe(false);
    expect(bookingNeedsPayment(undefined)).toBe(false);
    expect(sessionBookingAllowed(null)).toBe(false);
    expect(sessionBookingAllowed(undefined)).toBe(false);
  });

  it('treats an explicit empty fee as "no fee" and rejects unusable amounts', () => {
    expect(parseSessionFeeInput('')).toBeNull();
    expect(parseSessionFeeInput('60')).toBe(60);
    expect(parseSessionFeeInput('60.50')).toBe(60.5);
    expect(parseSessionFeeInput('0')).toBe('invalid');
    expect(parseSessionFeeInput('10000001')).toBe('invalid');
    expect(parseSessionFeeInput('25000')).toBe(25000);
    expect(parseSessionFeeInput('abc')).toBe('invalid');
  });
});

describe('fees before card payments are set up', () => {
  it('does not ask for payment while the therapist cannot take cards', () => {
    expect(bookingNeedsPayment({ amount: 60, currency: 'gbp', chargeable: false })).toBe(false);
    expect(chargeableFee({ amount: 60, currency: 'gbp', chargeable: false })).toBeNull();
    expect(sessionBookingAllowed({ amount: 60, currency: 'gbp', chargeable: false })).toBe(false);
  });
  it('asks for payment once cards are ready', () => {
    const fee = { amount: 60, currency: 'gbp', chargeable: true };
    expect(bookingNeedsPayment(fee)).toBe(true);
    expect(chargeableFee(fee)).toBe(fee);
  });
});

it('allows free booking only for an explicit free choice', () => {
  expect(sessionBookingAllowed({ amount: 0, currency: 'gbp', chargeable: false })).toBe(true);
  expect(bookingNeedsPayment({ amount: 0, currency: 'gbp' })).toBe(false);
});
