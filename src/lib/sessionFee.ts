import { supabase } from '@/integrations/supabase/client';

/** One saved fee per therapist. No saved fee means their sessions are free. */
export interface SavedSessionFee {
  amount: number;
  currency: string;
}

export const SESSION_FEE_CURRENCIES = ['gbp', 'usd', 'eur', 'cad', 'aud'] as const;
export const SESSION_FEE_MIN = 1;
export const SESSION_FEE_MAX = 10000000;

/** A saved fee means the client pays before the time is booked; no fee means free. */
export function bookingNeedsPayment(fee: SavedSessionFee | null | undefined): boolean {
  return !!fee && Number.isFinite(fee.amount) && fee.amount > 0;
}

/** Empty input clears the fee (free sessions). Returns 'invalid' for anything unusable. */
export function parseSessionFeeInput(input: string): number | null | 'invalid' {
  const text = input.trim();
  if (!text) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return 'invalid';
  const value = Number(text);
  if (value < SESSION_FEE_MIN || value > SESSION_FEE_MAX) return 'invalid';
  return value;
}

export function formatSessionFee(fee: SavedSessionFee): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: fee.currency.toUpperCase() }).format(fee.amount);
  } catch {
    // An unexpected currency must never crash the billing page.
    return `${fee.amount.toFixed(2)} ${fee.currency.toUpperCase()}`;
  }
}

/** Reads a therapist's saved fee. Throws when the read fails, so callers never mistake an error for "free". */
export async function fetchSavedSessionFee(therapistId: string): Promise<SavedSessionFee | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- table added after the generated types
  const { data, error } = await (supabase as any)
    .from('therapist_session_fees')
    .select('amount, currency')
    .eq('therapist_id', therapistId)
    .maybeSingle();
  if (error) throw error;
  return data ? { amount: Number(data.amount), currency: String(data.currency) } : null;
}
