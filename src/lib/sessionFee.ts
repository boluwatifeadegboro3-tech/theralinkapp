import { supabase } from '@/integrations/supabase/client';

/** One saved fee per therapist. No saved fee means unknown; amount 0 is an explicit free-session choice. */
export interface SavedSessionFee {
  amount: number;
  currency: string;
  /** False while card setup is unfinished; never makes a paid session free. */
  chargeable?: boolean;
}

/** Every currency Stripe can take a card payment in, so a therapist can charge in any of them. */
export const SESSION_FEE_CURRENCIES: readonly string[] = ('gbp usd eur cad aud nzd ngn ghs kes zar aed afn all amd ang aoa ars awg azn bam bbd bdt bgn bhd bif bmd bnd bob brl bsd bwp byn bzd ' +
  'cdf chf clp cny cop crc cve czk djf dkk dop dzd egp etb fjd fkp gel gip gmd gnf gtq gyd hkd hnl htg huf idr ils inr isk jmd jod jpy kgs khr kmf krw kwd kyd kzt lak lbp lkr lrd lsl ' +
  'mad mdl mga mkd mmk mnt mop mur mvr mwk mxn myr mzn nad nio nok npr omr pab pen pgk php pkr pln pyg qar ron rsd rub rwf sar sbd scr sek sgd shp sle sos srd std szl thb tjs tnd top try ttd twd tzs ' +
  'uah ugx uyu uzs vnd vuv wst xaf xcd xof xpf yer zmw').split(' ');
export const SESSION_FEE_MIN = 1;
export const SESSION_FEE_MAX = 10000000;

/** A chargeable saved fee means the client pays before the time is booked; an unchargeable fee never permits free booking. */
export function bookingNeedsPayment(fee: SavedSessionFee | null | undefined): boolean {
  return !!fee && fee.chargeable !== false && Number.isFinite(fee.amount) && fee.amount > 0;
}

/** The fee clients are actually asked to pay right now, or null when payment cannot be started. */
export function chargeableFee(fee: SavedSessionFee | null | undefined): SavedSessionFee | null {
  return fee && bookingNeedsPayment(fee) ? fee : null;
}

/** Empty input explicitly chooses free sessions. Returns 'invalid' for anything unusable. */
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
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: fee.currency.toUpperCase(), ...(Number.isInteger(fee.amount) && { minimumFractionDigits: 0 }) }).format(fee.amount);
  } catch {
    // An unexpected currency must never crash the billing page.
    return `${fee.amount.toFixed(2)} ${fee.currency.toUpperCase()}`;
  }
}

/** Reads a therapist's saved fee. Throws when the read fails, so callers never mistake an error for "free". */
export async function fetchSavedSessionFee(therapistId: string): Promise<SavedSessionFee | null> {
  const { data: rows, error } = await supabase.rpc('get_public_session_fee', { p_therapist_id: therapistId });
  const data = rows?.[0];
  if (error) throw error;
  if (!data) return null;
  return { amount: Number(data.amount), currency: String(data.currency), chargeable: Number(data.amount) === 0 ? false : await therapistTakesCards(therapistId) };
}

/** Whether the therapist's Stripe account can take card payments. */
async function therapistTakesCards(therapistId: string): Promise<boolean> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- function added after the generated types
  const { data, error } = await (supabase as any).rpc('therapist_takes_cards', { p_therapist_id: therapistId });
  // Before the database function exists, keep the earlier behaviour (fee charged);
  // the payment step itself still refuses when cards are not ready.
  if (error) return true;
  return data === true;
}

/** Unknown fees and unfinished card setup cannot fall through to free booking. */
export function sessionBookingAllowed(fee: SavedSessionFee | null | undefined): boolean {
  return !!fee && (fee.amount === 0 || bookingNeedsPayment(fee));
}
