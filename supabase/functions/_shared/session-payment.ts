const ZERO_DECIMAL = new Set(['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'vnd', 'vuv', 'xaf', 'xof', 'xpf']);

// Stripe wants these in thousandths, rounded to the nearest ten.
const THREE_DECIMAL = new Set(['bhd', 'jod', 'kwd', 'omr', 'tnd']);
// No smaller coin, but Stripe still wants hundredths, in whole units only.
const WHOLE_UNITS = new Set(['isk', 'ugx']);

/**
 * Stripe shows the price in the client's own currency where it supports that
 * currency, adds its conversion cost to the client's price and pays the
 * therapist the exact fee. Never convert a fee ourselves. On the pinned API
 * version `amount_total` and `currency` stay in the therapist's currency, so
 * the checks below still compare against the fee.
 */
export const PAY_IN_OWN_CURRENCY = { adaptive_pricing: { enabled: true } } as const;

export const toMinorUnits = (amount: number, currency: string) => {
  const code = currency.toLowerCase();
  if (ZERO_DECIMAL.has(code)) return Math.round(amount);
  if (THREE_DECIMAL.has(code)) return Math.round(amount * 100) * 10;
  if (WHOLE_UNITS.has(code)) return Math.round(amount) * 100;
  return Math.round(amount * 100);
};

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