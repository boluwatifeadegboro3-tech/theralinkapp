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
  // Some national lines start with a star (Chile's *4141); without it the call goes nowhere.
  return `tel:${/^[+*]/.test(trimmed) ? trimmed[0] : ''}${trimmed.replace(/\D/g, '')}`;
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

/** Countries with their own number, each from the government or police there. Checked 2027-01-01. */
const OWN_NUMBER: Record<string, string> = {
  CA: '911', AU: '000',
  GH: '112', // one number for police, fire and ambulance since 2020: https://www.modernghana.com/news/981740/112-new-hotline-for-all-emergency-services.html
  IN: '112', // https://www.mha.gov.in/en/commoncontent/emergency-response-support-system-erss
  KE: '999', // https://nationalpolice.go.ke/sites/default/files/2025-01/NPS%20Customer%20Service%20Charter.pdf
  MY: '999', // https://www.malaysia.gov.my/en/topics/mers-999-emergency-line
  NZ: '111', // https://www.police.govt.nz/contact-us/111-police-emergency
  PH: '911', // https://calabarzon.dilg.gov.ph/one-number-for-all-emergencies-unified-911-to-launch-nationwide/
};

/** The emergency number for a country, or null when we have not confirmed one. */
export function emergencyNumberFor(country: string | null | undefined): string | null {
  const code = toCountryCode(country);
  if (!code) return null;
  const verified = findCrisisCountry(code);
  if (verified) return verified.emergencyNumber;
  return OWN_NUMBER[code] ?? (USES_112.has(code) ? '112' : null);
}

const digits = (phone: string | null) => (phone ?? '').replace(/\D/g, '');

/**
 * Stored numbers known to be wrong, replaced or missing their hours. Every country
 * in the list was checked between 2026-12-23 and 2026-12-24. Applied when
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
  // https://www.moh.gov.sg/seeking-healthcare/find-a-facility-or-service/mental-health-services/
  'SG:18002214444': { phone: '1767' },
  // https://befrienders.org.my/
  'MY:60379568145': { description: 'Free emotional support, 24 hours a day.', phone: '03-7627 2929' },
  // https://telljp.com/tell-hours/
  'JP:0357740992': { description: 'Free support in English. Open every day from 9am, and all night from Saturday to Monday.', phone: '0800-300-8355' },
  // Into The Light does not run a phone line; this is the health ministry's.
  // https://kesprimkom.kemkes.go.id (FAQ Layanan Hotline Healing119.id)
  'ID:622178845555': { title: 'Healing119.id', description: 'Free health ministry crisis line. Call 119, then choose extension 8.', phone: '119', url: 'https://www.healing119.id' },
  // The old number was incomplete. https://help.unhcr.org/egypt/en/health-services/mental-health/
  'EG:207621602': { title: 'General Secretariat of Mental Health', description: 'National psychological support line.', phone: '16328' },
  // One national number since 1 May 2025. https://en.nhc.gov.cn/2025-02/14/c_86389.htm
  'CN:01082951332': { title: 'National mental health support line', description: 'Psychological support and crisis help, in every province.', phone: '12356' },
  // https://www.ventanillaunicasocial.gob.cl/ficha/310/fono-prevencion-suicidio
  'CL:6003607777': { title: 'Línea de Prevención del Suicidio', description: 'Free, 24 hours a day, from a mobile. From a landline call 600 360 7777.', phone: '*4141' },
  // iCall is not open at night. https://pib.gov.in/PressReleasePage.aspx?PRID=1866498
  'IN:9152987821': { title: 'Tele-MANAS', description: 'Free government mental health line, 24 hours a day, in many languages.', phone: '14416' },
  // Opened September 2025. https://portugal.gov.pt/pt/gc25/comunicacao/noticias/nova-linha-de-prevencao-do-suicidio-entra-em-funcionamento
  'PT:213544545': { title: 'Linha Nacional de Prevenção do Suicídio', description: 'Free, 24 hours a day.', phone: '1411' },
  // https://www.sanidad.gob.es/linea024/home.htm
  'ES:717003717': { title: 'Línea 024', description: 'Free national suicide prevention line, 24 hours a day.', phone: '024' },
  // https://www.info.gouv.fr/actualite/3114-le-numero-national-de-prevention-du-suicide-a-composer
  'FR:0972394050': { title: '3114, prévention du suicide', description: 'Free national suicide prevention line, 24 hours a day.', phone: '3114', url: 'https://3114.fr' },
  // https://gna.org.gh/2026/09/suicide-prevention-must-be-part-of-everyday-conversations-gasp/
  'GH:233302662626': { description: 'Free national helpline.', phone: '0800 678 678' },
  // https://vietnamnews.vn/society/1717892/the-lifesaving-power-of-a-phone-call.html
  'VN:1800599920': { title: 'Ngày Mai', description: 'Emotional support from trained volunteers. Not open at all hours.', phone: '096 306 1414' },
  // The older number keeps daytime hours; 937 is answered day and night. https://www.emro.who.int/mhps/mental_health_professionals.html
  'SA:920033360': { title: 'Ministry of Health', description: 'Answered 24 hours a day. For a psychological consultation in the daytime, call 920033360.', phone: '937' },
  // https://gulfnews.com/lifestyle/you-do-not-have-to-cope-alone-10-free-uae-mental-health-services-1.500462890
  'AE:8004673': { title: 'National mental support line', description: 'Free support by call or WhatsApp, 8am to 8pm.' },
  // https://mb.com.ph/2026/01/03/doh-nearly-1000-callers-seek-help-from-mental-health-hotline
  'PH:09175584673': { title: 'NCMH Crisis Hotline', description: '24 hours a day. From a landline you can also call 1553.', phone: '0917 899 8727' },
  // https://findahelpline.com/organizations/1323
  'TH:027136793': { title: 'Department of Mental Health hotline', description: 'Free, 24 hours a day.', phone: '1323' },
  // https://www.minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx
  'CO:106': { description: 'Free national mental health line, 24 hours a day.' },
  // The number listed answers in French; Dutch speakers have their own line.
  'BE:080032123': { description: 'In French, 24 hours a day. In Dutch, call 1813.' },
  // Lifeline is not open overnight; 1737 is. https://mentalhealth.org.nz/get-help-support/helplines-support/national-helplines/
  // https://www.ethniccommunities.govt.nz/resources/disaster-and-emergency-support-hub/mental-health-and-wellbeing-support
  'NZ:0800543354': { title: 'Need to talk? 1737', description: 'Free call or text to a trained counsellor, 24 hours a day.', phone: '1737', url: 'https://1737.org.nz' },
  // Office hours only, so say so. https://findahelpline.com/countries/ke
  'KE:254722178177': { description: 'Suicide prevention and emotional support. Monday to Friday, 9am to 5pm. At other times call 999 or 112.' },
  // Mental health is option 5. https://www.gob.pe/20715-como-prevenir-el-suicidio
  'PE:113': { title: 'Línea 113 Salud', description: 'Free health ministry line, 24 hours a day. Call 113, then choose option 5.' },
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
