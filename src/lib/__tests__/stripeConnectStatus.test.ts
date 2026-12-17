import { describe, expect, it } from 'vitest';
import { connectState } from '../stripeConnectStatus';
import { SESSION_PAYMENT_CAPABILITIES } from '../../../supabase/functions/stripe-connect-account/capabilities';
import { paymentReturnOrigin } from '../../../supabase/functions/_shared/payment-return-origin';
describe('Stripe readiness', () => {
  it('uses HTTPS for live payment returns even from the local preview', () => {
    expect(paymentReturnOrigin('http://localhost:8080')).toBe('https://theralinkapp.me');
    expect(paymentReturnOrigin('https://theralinkapp.me/anything')).toBe('https://theralinkapp.me');
    expect(paymentReturnOrigin('https://id-preview--b78ebab1-2e1a-488f-b95f-c487bb4126ab.lovable.app')).toBe('https://id-preview--b78ebab1-2e1a-488f-b95f-c487bb4126ab.lovable.app');
    // Someone else's Lovable preview is not this app, so it returns to the live site.
    expect(paymentReturnOrigin('https://id-preview--example.lovable.app')).toBe('https://theralinkapp.me');
  });
  it('never sends payment returns to an unapproved site', () => {
    expect(paymentReturnOrigin('https://theralinkapp.me.evil.example')).toBe('https://theralinkapp.me');
    expect(paymentReturnOrigin('invalid')).toBe('https://theralinkapp.me');
  });
  it('requests Stripe’s required card and transfer capabilities together', () => {
    expect(SESSION_PAYMENT_CAPABILITIES.card_payments.requested).toBe(true);
    expect(SESSION_PAYMENT_CAPABILITIES.transfers.requested).toBe(true);
  });
  const base = { connected: true, charges_enabled: false, details_submitted: true };
  it('does not treat submitted details as permission to charge', () => {
    expect(connectState(base)).toBe('action-needed');
  });
  it('keeps pending review distinct from ready', () => {
    expect(connectState({ ...base, pending_verification: true, requirements: [] })).toBe('reviewing');
  });
  it('requires charge capability before enabling payments', () => {
    expect(connectState({ ...base, charges_enabled: true })).toBe('ready');
  });
  it('does not offer setup to ineligible accounts', () => {
    expect(connectState({ ...base, eligible: false })).toBe('ineligible');
  });
});