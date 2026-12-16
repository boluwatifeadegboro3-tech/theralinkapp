import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const { download, upsert, invoke, payment } = vi.hoisted(() => ({ download: vi.fn(async (_input: unknown) => undefined), upsert: vi.fn(async () => ({ error: null })), invoke: vi.fn(async () => ({ data: { paid: true }, error: null })), payment: { unpaid: false } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'therapist-1' }, profile: { nickname: 'Therapist' } }) }));
vi.mock('@/lib/generateSuperbillPdf', () => ({ generateSuperbillPdf: download }));
vi.mock('../TherapistSubscriptionCard', () => ({ TherapistSubscriptionCard: () => <div>Subscription options</div> }));
vi.mock('@/hooks/useSavedSessionFee', () => ({ useSavedSessionFee: () => ({ fee: null, loading: false, failed: false, reload: vi.fn() }) }));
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

const openTab = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0, ctrlKey: false });
const openDetails = async () => fireEvent.click(await screen.findByRole('button', { name: /Your details on receipts/ }));
const openSample = async () => fireEvent.click(await screen.findByRole('button', { name: /See a sample superbill/ }));

describe('visible superbills', () => {
  it('starts with the fee and card payments and keeps draft receipt details mounted between tabs', async () => {
    const { container } = render(<TherapistBillingHub />);
    expect(screen.getByRole('tab', { name: 'Get paid' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Session fee')).toBeVisible();
    expect(screen.getByText('Card payments')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Set fee' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Offer free sessions instead/ }));
    expect(screen.getByText(/Your sessions are free to book now/)).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
    openTab('Superbills');
    await openDetails();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    fireEvent.change(await screen.findByLabelText('Registration number'), { target: { value: 'UNSAVED' } });
    openTab('Plan');
    expect(screen.getByText('Subscription options')).toBeVisible();
    openTab('Superbills');
    expect(screen.getByLabelText('Registration number')).toHaveValue('UNSAVED');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('honours existing section deep links without overwriting the console view parameter', async () => {
    render(<TherapistBillingHub />, { initialEntries: ['/therapist?view=admin&section=superbills'] });
    expect(screen.getByRole('tab', { name: 'Superbills' })).toHaveAttribute('aria-selected', 'true');
    await openSample();
    expect(await screen.findByRole('button', { name: 'Download sample PDF' })).toBeVisible();
  });
  it('checks an owned pending charge through server verification instead of self-marking it paid', async () => {
    payment.unpaid = true;
    try {
      const { container } = render(<TherapistBillingHub />);
      openTab('Payments');
      expect(await screen.findByText('Waiting', { selector: 'span' })).toBeInTheDocument();
      fireEvent.click(await screen.findByRole('button', { name: /Client display name/ }));
      fireEvent.click(await screen.findByRole('button', { name: 'Check card payment' }));
      await waitFor(() => expect(invoke).toHaveBeenCalledWith('pay-session-charge', { body: { action: 'verify', charge_id: 'charge-1' } }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Check card payment' })).not.toBeDisabled());
      expect(await axe(container)).toHaveNoViolations();
    } finally { payment.unpaid = false; }
  });
  it('shows an accessible sample and credential form without inventing a payment or diagnosis', async () => {
    const { container } = render(<TherapistBillingHub />);
    openTab('Superbills');
    await openSample();
    await openDetails();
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
    openTab('Superbills');
    await openDetails();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(await screen.findByLabelText('Registration number'), { target: { value: 'REG-200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save details' }));
    await waitFor(() => expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ therapist_id: 'therapist-1', license_number: 'REG-200' }), { onConflict: 'therapist_id' }));
  });

  it('downloads an actual session using only stored clinical and payment fields', async () => {
    render(<TherapistBillingHub />);
    openTab('Superbills');
    expect(await screen.findByText(/£60\.00 · paid · codes missing/)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Download superbill for Client display name/ }));
    await waitFor(() => expect(download).toHaveBeenCalledWith(expect.objectContaining({ sessionDate: '2026-11-27', amount: 60, paidStatus: 'paid', cptCode: null, diagnosisCode: null })));
  });
});