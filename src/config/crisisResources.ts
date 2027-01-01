// Crisis resource configuration.
//
// Rules for this file:
// - Only countries with resources verified by a human are listed here.
// - Everything else falls back to an external, founder-approved directory.
// - Never add an entry without a source and a verification date.
// - Theralink is not an emergency service: emergency guidance always comes first.

export interface CrisisLine {
  /** Stable id used to look up the translated description/hours. */
  id: string;
  name: string;
  /** What the line is for, in plain language. English fallback; translated via i18n using `id`. */
  description: string;
  call?: string;
  text?: string;
  chatUrl?: string;
  hours: string;
}

export interface CrisisCountry {
  /** ISO 3166-1 alpha-2 */
  code: string;
  name: string;
  /** Number to call when someone may be in immediate danger. */
  emergencyNumber: string;
  emergencyLabel: string;
  lines: CrisisLine[];
  source: string;
  lastVerified: string; // ISO date
  nextReview: string; // ISO date
}

/** Founder-approved external directory used for every country we have not verified. */
export const CRISIS_DIRECTORY = {
  name: 'Find A Helpline',
  url: 'https://findahelpline.com',
  description: 'A free directory of verified helplines in over 130 countries.',
} as const;

export const CRISIS_COUNTRIES: CrisisCountry[] = [
  {
    code: 'US',
    name: 'United States',
    emergencyNumber: '911',
    emergencyLabel: 'Emergency services',
    lines: [
      {
        id: 'lifeline988',
        name: '988 Suicide & Crisis Lifeline',
        description: 'Free, confidential support for people in distress.',
        call: '988',
        text: '988',
        chatUrl: 'https://988lifeline.org/chat/',
        hours: '24 hours, every day',
      },
    ],
    source: 'https://988lifeline.org',
    lastVerified: '2026-08-29',
    nextReview: '2027-02-28',
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    emergencyNumber: '999',
    emergencyLabel: 'Emergency services',
    lines: [
      {
        id: 'samaritans',
        name: 'Samaritans',
        description: 'Someone to talk to, whatever you are going through.',
        call: '116 123',
        hours: '24 hours, every day',
      },
      {
        id: 'shout',
        name: 'Shout',
        description: 'Text-based support if talking out loud feels like too much.',
        text: '85258',
        hours: '24 hours, every day',
      },
      {
        id: 'nhs111',
        name: 'NHS 111',
        description: 'Urgent help that is not life-threatening. Choose the mental health option when you call.',
        call: '111',
        hours: '24 hours, every day',
      },
    ],
    source: 'https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/',
    lastVerified: '2026-08-29',
    nextReview: '2027-02-28',
  },
];

export function findCrisisCountry(code: string | null | undefined): CrisisCountry | null {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  const aliases: Record<string, string> = { uk: 'gb', 'great britain': 'gb', usa: 'us', 'united states of america': 'us' };
  const value = aliases[normalized] ?? normalized;
  return CRISIS_COUNTRIES.find((c) => c.code.toLowerCase() === value || c.name.toLowerCase() === value) ?? null;
}

/** Time zones that belong to exactly one country we hold numbers for. */
const ZONE_COUNTRY: Record<string, string> = {
  'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Lisbon': 'PT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT', 'Europe/Warsaw': 'PL', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Zurich': 'CH',
  'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR',
  'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Africa/Cairo': 'EG',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU',
  'Pacific/Auckland': 'NZ', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Singapore': 'SG', 'Asia/Manila': 'PH', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Kuching': 'MY', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR',
};

/**
 * A suggestion only, derived from the device's time zone or language. The user must confirm it —
 * we never treat this as a known location and we never request geolocation.
 */
export function suggestCountryCode(): string | null {
  if (typeof navigator === 'undefined') return null;
  // The device's time zone is a better hint than its language: many people in
  // the UK or Nigeria have a browser set to US English.
  try {
    const fromZone = ZONE_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone];
    if (fromZone) return fromZone;
  } catch { /* fall through to language */ }
  const locales = [navigator.language, ...(navigator.languages ?? [])].filter(Boolean);
  for (const locale of locales) {
    const region = locale.split('-')[1];
    if (region && region.length === 2) return region.toUpperCase();
  }
  return null;
}
