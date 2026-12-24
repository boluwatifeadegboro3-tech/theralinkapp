import { inEnglish, type Say } from '@/i18n/plain';
/** Practitioner details printed on insurance receipts (superbills). */
export interface BillingProfile {
  practice_name: string | null;
  npi: string | null;
  license_number: string | null;
  license_state: string | null;
  taxonomy_code: string | null;
  practice_address: string | null;
  practice_phone: string | null;
}

export const EMPTY_BILLING_PROFILE: BillingProfile = {
  practice_name: null, npi: null, license_number: null, license_state: null,
  taxonomy_code: null, practice_address: null, practice_phone: null,
};

/** US NPIs are exactly 10 digits. Empty is allowed (non-US practitioners). */
export function isValidNpi(value: string): boolean {
  const v = value.trim();
  return v === '' || /^\d{10}$/.test(v);
}

/** Rows to print, skipping anything the therapist hasn't filled in. */
export function billingProfileRows(p: BillingProfile | null, say: Say = inEnglish): Array<[string, string]> {
  if (!p) return [];
  const licence = [p.license_number, p.license_state].filter(Boolean).join(' · ');
  const rows: Array<[string, string | null]> = [
    [say('Practice'), p.practice_name],
    ['NPI', p.npi],
    [say('Licence'), licence || null],
    [say('Taxonomy code'), p.taxonomy_code],
    [say('Address'), p.practice_address],
    [say('Phone'), p.practice_phone],
  ];
  return rows.filter((r): r is [string, string] => !!r[1] && r[1].trim() !== '');
}
