const ZERO_DECIMAL = new Set(['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf']);

export const toMinorUnits = (amount: number, currency: string) =>
  Math.round(amount * (ZERO_DECIMAL.has(currency.toLowerCase()) ? 1 : 100));

export interface PaymentCharge {
  id: string;
  therapist_id: string;
  client_id: string;
  amount: number;
  currency: string;
}

interface CheckoutRecord {
  metadata: Record<string, string> | null;
  amount_total: number | null;
  currency: string | null;
  payment_status: string;
}

export function mayAccessCharge(charge: PaymentCharge, userId: string, action: 'checkout' | 'verify') {
  return charge.client_id === userId || (action === 'verify' && charge.therapist_id === userId);
}

export function checkoutMatchesCharge(session: CheckoutRecord, charge: PaymentCharge) {
  return session.metadata?.charge_id === charge.id
    && session.amount_total === toMinorUnits(Number(charge.amount), charge.currency)
    && session.currency?.toLowerCase() === charge.currency.toLowerCase();
}

export function verifiedCardPayment(session: CheckoutRecord, charge: PaymentCharge) {
  return session.payment_status === 'paid' && checkoutMatchesCharge(session, charge);
}