// Helpers for showing the right crisis numbers for where someone is.
//
// The `resources` table stores countries by English name ("Nigeria"), while the
// country picker and most profiles use two-letter codes ("NG"). Everything that
// matches a person to a helpline goes through here so the two always agree.
import { COUNTRY_CODES } from '@/config/countries';
import { CRISIS_COUNTRIES, findCrisisCountry } from '@/config/crisisResources';

export interface CrisisRow {
  id: string;
  country: string | null;
  title: string;
  description: string | null;
  phone: string | null;
  url?: string | null;
  is_global: boolean;
}

const ALIASES: Record<string, string> = {
  uk: 'GB', 'great britain': 'GB', england: 'GB', scotland: 'GB', wales: 'GB', 'northern ireland': 'GB',
  usa: 'US', 'united states of america': 'US',
  uae: 'AE',
  // Newer systems call it "Türkiye", so the stored English name needs its own entry.
  turkey: 'TR',
};

let englishNames: Map<string, string> | null = null;
/** English country name -> code. Always English, whatever language the app is in. */
function englishNameToCode(): Map<string, string> {
  if (englishNames) return englishNames;
  const map = new Map<string, string>();
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    COUNTRY_CODES.forEach((code) => {
      const name = names.of(code);
      if (name) map.set(name.toLowerCase(), code);
    });
  } catch {
    CRISIS_COUNTRIES.forEach((c) => map.set(c.name.toLowerCase(), c.code));
  }
  englishNames = map;
  return map;
}

/** Turns a code or an English country name into a two-letter code. */
export function toCountryCode(value: string | null | undefined): string | null {
  const key = value?.trim().toLowerCase();
  if (!key) return null;
  if (ALIASES[key]) return ALIASES[key];
  if (/^[a-z]{2}$/.test(key)) return COUNTRY_CODES.includes(key.toUpperCase()) ? key.toUpperCase() : null;
  return englishNameToCode().get(key) ?? null;
}

export function countryFlag(value: string | null | undefined): string {
  const code = toCountryCode(value);
  if (!code) return '';
  return String.fromCodePoint(...code.split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** A dialable link. Keeps a leading + so international numbers still connect. */
export function telHref(phone: string): string {
  const trimmed = phone.trim();
  return `tel:${trimmed.startsWith('+') ? '+' : ''}${trimmed.replace(/\D/g, '')}`;
}

// Countries where 112 reaches the emergency services.
// Source: European Emergency Number Association, https://eena.org/about-112/whats-112-all-about/
// South Africa: https://digital-strategy.ec.europa.eu/en/policies/112 (mobile phones)
// Nigeria: national emergency number. Checked 2026-12-22.
const USES_112 = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'AL', 'GE', 'MD', 'IS', 'MK', 'ME', 'LI', 'NO', 'RS', 'CH', 'TR',
  'ZA', 'NG',
]);

/** The emergency number for a country, or null when we have not confirmed one. */
export function emergencyNumberFor(country: string | null | undefined): string | null {
  const code = toCountryCode(country);
  if (!code) return null;
  const verified = findCrisisCountry(code);
  if (verified) return verified.emergencyNumber;
  if (code === 'CA') return '911';
  if (code === 'AU') return '000';
  return USES_112.has(code) ? '112' : null;
}

const digits = (phone: string | null) => (phone ?? '').replace(/\D/g, '');

/**
 * Stored numbers known to be wrong or replaced, checked 2026-12-22. Applied when
 * rows are read, so a person in crisis never sees the old one even if the
 * database has not been updated yet. `null` hides the row.
 */
const CORRECTIONS: Record<string, Partial<CrisisRow> | null> = {
  // 1393 was merged into 109 on 1 January 2024. https://www.korea.kr/news/policyNewsView.do?newsId=148921874
  'KR:1393': { title: 'Suicide Prevention Hotline 109', phone: '109' },
  // 182 books hospital appointments, it is not a helpline. https://www.mhrs.gov.tr/en
  'TR:182': null,
  // Talk Suicide Canada became 9-8-8 on 30 November 2023. https://988.ca
  'CA:18334564566': { title: '9-8-8: Suicide Crisis Helpline', description: 'Call or text, 24 hours a day, in English and French.', phone: '988', url: 'https://988.ca' },
  // Current toll-free 24-hour number. https://lifeline-international.com/member/nigeria-surpin/
  'NG:2348062106493': { phone: '+234 800 078 7746' },
};

function siteKey(url: string | null | undefined): string | null {
  if (!url) return null;
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return null; }
}

/** Applies corrections and drops repeated listings. */
export function cleanCrisisRows<T extends CrisisRow>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    const code = toCountryCode(row.country);
    const fix = code ? CORRECTIONS[`${code}:${digits(row.phone)}`] : undefined;
    if (fix === null) continue;
    const next = fix ? { ...row, ...fix } : row;
    const key = next.is_global
      ? `global:${siteKey(next.url) ?? next.title.toLowerCase()}`
      : `${code ?? next.country}:${digits(next.phone) || next.title.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(next);
  }
  return out;
}

/** Rows for one country, whichever way the country is written on either side. */
export function rowsForCountry<T extends CrisisRow>(rows: T[], country: string | null | undefined): T[] {
  const code = toCountryCode(country);
  if (!code) return [];
  return rows.filter((r) => !r.is_global && toCountryCode(r.country) === code);
}

/** True when a row repeats a number the verified panel already shows. */
export function isShownInVerifiedPanel(row: CrisisRow, country: string | null | undefined): boolean {
  const verified = findCrisisCountry(toCountryCode(country));
  if (!verified) return false;
  const shown = [verified.emergencyNumber, ...verified.lines.flatMap((l) => [l.call, l.text])].filter(Boolean) as string[];
  return shown.some((n) => digits(n) === digits(row.phone));
}

export interface UrgentLine { id: string; title: string; description: string | null; phone: string }

/**
 * Up to three numbers for a crisis reached mid-exercise. Works with no rows at
 * all, so a failed or slow request never leaves the screen without a number.
 */
export function urgentLines(rows: CrisisRow[], country: string | null | undefined): UrgentLine[] {
  const lines: UrgentLine[] = [];
  const verified = findCrisisCountry(toCountryCode(country));
  const emergency = emergencyNumberFor(country);
  const add = (l: UrgentLine) => {
    if (!lines.some((x) => digits(x.phone) === digits(l.phone))) lines.push(l);
  };
  verified?.lines.filter((l) => l.call).forEach((l) => add({ id: l.id, title: l.name, description: l.description, phone: l.call! }));
  const cleaned = cleanCrisisRows(rows).filter((r) => r.phone);
  const local = rowsForCountry(cleaned, country);
  // A person to talk to first, then the stored emergency service.
  const isEmergency = (r: CrisisRow) => /^emergency services$/i.test(r.title);
  [...local.filter((r) => !isEmergency(r)), ...local.filter(isEmergency)]
    .forEach((r) => add({ id: r.id, title: r.title, description: r.description, phone: r.phone! }));
  if (!lines.length) cleaned.filter((r) => r.is_global).forEach((r) => add({ id: r.id, title: r.title, description: r.description, phone: r.phone! }));
  const number = emergency ?? (lines.some((l) => /^emergency services$/i.test(l.title)) ? null : '112');
  if (!number) return lines.slice(0, 3);
  const others = lines.filter((l) => digits(l.phone) !== number && !/^emergency services$/i.test(l.title));
  return [...others.slice(0, 2), { id: `emergency-${number}`, title: 'Emergency services', description: null, phone: number }];
}
