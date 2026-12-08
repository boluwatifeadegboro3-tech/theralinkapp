import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const { download, upsert, invoke, payment } = vi.hoisted(() => ({ download: vi.fn(async (_input: unknown) => undefined), upsert: vi.fn(async () => ({ error: null })), invoke: vi.fn(async () => ({ data: { paid: true }, error: null })), payment: { unpaid: false } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'therapist-1' }, profile: { nickname: 'Therapist' } }) }));
vi.mock('@/lib/generateSuperbillPdf', () => ({ generateSuperbillPdf: download }));
vi.mock('../settings/CardPaymentsCard', () => ({ CardPaymentsCard: () => <div>Card payments</div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  functions: { invoke },
  from: (table: string) => {
    const billing = { practice_name: 'Example Practice', npi: null, license_number: 'REG-100', license_state: 'UK', taxonomy_code: null, practice_address: 'Practice address', practice_phone: null };
    const data = table === 'therapist_session_fees' ? null : table === 'session_charges' ? [{ id: 'charge-1', client_id: 'client-1', session_date: '2026-11-27', amount: 60, currency: 'gbp', paid_status: payment.unpaid ? 'unpaid' : 'paid', cpt_code: null, diagnosis_code: null, stripe_checkout_session_id: 'cs_test' }] : table === 'profiles' ? { nickname: 'Client display name' } : billing;
    const builder = { select: () => builder, eq: () => builder, order: () => builder, limit: async () => ({ data, error: null }), maybeSingle: async () => ({ data, error: null }), upsert };
    return builder;
  },
} }));

import { TherapistBillingHub } from '../TherapistBillingHub';

describe('visible superbills', () => {
  it('checks an owned pending charge through server verification instead of self-marking it paid', async () => {
    payment.unpaid = true;
    try {
      const { container } = render(<TherapistBillingHub />);
      fireEvent.click(await screen.findByRole('button', { name: 'Check card payment' }));
      await waitFor(() => expect(invoke).toHaveBeenCalledWith('pay-session-charge', { body: { action: 'verify', charge_id: 'charge-1' } }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Check card payment' })).not.toBeDisabled());
      expect(await axe(container)).toHaveNoViolations();
    } finally { payment.unpaid = false; }
  });
  it('shows an accessible sample and credential form without inventing a payment or diagnosis', async () => {
    const { container } = render(<TherapistBillingHub />);
    await screen.findByRole('button', { name: 'Download sample PDF' });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await screen.findByLabelText('Registration number');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Download sample PDF' }));
    await waitFor(() => expect(download).toHaveBeenCalled());
    const input = download.mock.calls[download.mock.calls.length - 1]?.[0];
    expect(input).toMatchObject({ amount: 0, cptCode: null, diagnosisCode: null, paidStatus: 'Example only — not proof of payment' });
  });

  it('saves receipt credentials only against the signed-in therapist', async () => {
    render(<TherapistBillingHub />);
    await screen.findByRole('button', { name: 'Download sample PDF' });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(await screen.findByLabelText('Registration number'), { target: { value: 'REG-200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save details' }));
    await waitFor(() => expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ therapist_id: 'therapist-1', license_number: 'REG-200' }), { onConflict: 'therapist_id' }));
  });

  it('downloads the selected actual session using only stored clinical and payment fields', async () => {
    render(<TherapistBillingHub />);
    await screen.findByRole('button', { name: 'Download sample PDF' });
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Session to preview' }), { key: 'ArrowDown' });
    fireEvent.click(await screen.findByRole('option', { name: '2026-11-27 · 60.00 GBP · paid' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Download superbill' }));
    await waitFor(() => expect(download).toHaveBeenCalledWith(expect.objectContaining({ sessionDate: '2026-11-27', amount: 60, paidStatus: 'paid', cptCode: null, diagnosisCode: null })));
  });
});