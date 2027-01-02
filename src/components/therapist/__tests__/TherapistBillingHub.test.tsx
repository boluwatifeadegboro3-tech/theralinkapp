import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const { download, upsert, invoke, payment, rpc } = vi.hoisted(() => ({ download: vi.fn(async (_input: unknown) => undefined), upsert: vi.fn(async () => ({ error: null })), invoke: vi.fn(async () => ({ data: { paid: true }, error: null })), payment: { unpaid: false }, rpc: vi.fn(async () => ({ data: null, error: null })) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'therapist-1' }, profile: { nickname: 'Therapist' } }) }));
vi.mock('@/lib/generateReceiptPdf', () => ({ generateReceiptPdf: download }));
vi.mock('../TherapistSubscriptionCard', () => ({ TherapistSubscriptionCard: () => <div>Subscription options</div> }));
vi.mock('@/hooks/useSavedSessionFee', () => ({ useSavedSessionFee: () => ({ fee: null, loading: false, failed: false, reload: vi.fn() }) }));
vi.mock('../settings/CardPaymentsCard', () => ({ CardPaymentsCard: () => <div>Card payments</div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  functions: { invoke },
  rpc,
  from: (table: string) => {
    const billing = { practice_name: 'Example Practice', license_number: 'REG-100', license_state: 'UK', practice_address: 'Practice address', practice_phone: null };
    const data = table === 'therapist_session_fees' ? null : table === 'session_charges' ? [{ id: 'charge-1', client_id: 'client-1', session_date: '2026-11-27', amount: 60, currency: 'gbp', paid_status: payment.unpaid ? 'unpaid' : 'paid', stripe_checkout_session_id: 'cs_test' }] : table === 'profiles' ? { nickname: 'Client display name' } : billing;
    const builder = { select: () => builder, eq: () => builder, order: () => builder, limit: async () => ({ data, error: null }), maybeSingle: async () => ({ data, error: null }), upsert };
    return builder;
  },
} }));

import { TherapistBillingHub } from '../TherapistBillingHub';

const openTab = (name: string) => fireEvent.mouseDown(screen.getByRole('tab', { name }), { button: 0, ctrlKey: false });
const openDetails = async () => fireEvent.click(await screen.findByRole('button', { name: /Your details on receipts/ }));

describe('billing', () => {
  it('starts with the fee and card payments and keeps draft receipt details mounted between tabs', async () => {
    const { container } = render(<TherapistBillingHub />);
    expect(screen.getByRole('tab', { name: 'Get paid' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Session fee')).toBeVisible();
    expect(screen.getByText('Card payments')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Set fee' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Offer free sessions instead/ }));
    expect(screen.getByRole('button', { name: 'Make sessions free' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Ask about fees');
    expect(screen.queryByText(/Your sessions are free to book now/)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    openTab('Payments');
    await openDetails();
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    fireEvent.change(await screen.findByLabelText('Registration number'), { target: { value: 'UNSAVED' } });
    openTab('Plan');
    expect(screen.getByText('Subscription options')).toBeVisible();
    openTab('Payments');
    expect(screen.getByLabelText('Registration number')).toHaveValue('UNSAVED');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('saves an explicit free choice only when Make sessions free is selected', async () => {
    rpc.mockClear();
    render(<TherapistBillingHub />);
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Offer free sessions instead' }));
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Make sessions free' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('set_session_fee_choice', { p_amount: null, p_currency: 'gbp' }));
  });

  it('honours existing section deep links without overwriting the console view parameter', async () => {
    render(<TherapistBillingHub />, { initialEntries: ['/therapist?view=admin&section=superbills'] });
    expect(screen.getByRole('tab', { name: 'Payments' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText(/superbill/i)).not.toBeInTheDocument();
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
  it('saves receipt credentials only against the signed-in therapist', async () => {
    render(<TherapistBillingHub />);
    openTab('Payments');
    await openDetails();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(await screen.findByLabelText('Registration number'), { target: { value: 'REG-200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save details' }));
    await waitFor(() => expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ therapist_id: 'therapist-1', license_number: 'REG-200' }), { onConflict: 'therapist_id' }));
  });

  it('downloads a receipt with only what was paid, and no clinical codes', async () => {
    render(<TherapistBillingHub />);
    openTab('Payments');
    fireEvent.click(await screen.findByRole('button', { name: /Client display name/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Download receipt' }));
    await waitFor(() => expect(download).toHaveBeenCalledWith(expect.objectContaining({ sessionDate: '2026-11-27', amount: 60, paidStatus: 'paid' })));
    expect(JSON.stringify(download.mock.calls)).not.toMatch(/cpt|diagnosis|superbill/i);
  });
});
