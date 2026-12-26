import { inEnglish, type Say } from '@/i18n/plain';
/** Practitioner details printed on session receipts. */
export interface BillingProfile {
  practice_name: string | null;
  license_number: string | null;
  license_state: string | null;
  practice_address: string | null;
  practice_phone: string | null;
}

export const EMPTY_BILLING_PROFILE: BillingProfile = {
  practice_name: null, license_number: null, license_state: null,
  practice_address: null, practice_phone: null,
};

/** Rows to print, skipping anything the therapist hasn't filled in. */
export function billingProfileRows(p: BillingProfile | null, say: Say = inEnglish): Array<[string, string]> {
  if (!p) return [];
  const licence = [p.license_number, p.license_state].filter(Boolean).join(' · ');
  const rows: Array<[string, string | null]> = [
    [say('Practice'), p.practice_name],
    [say('Licence'), licence || null],
    [say('Address'), p.practice_address],
    [say('Phone'), p.practice_phone],
  ];
  return rows.filter((r): r is [string, string] => !!r[1] && r[1].trim() !== '');
}
