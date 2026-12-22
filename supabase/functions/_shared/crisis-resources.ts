// Crisis resource configuration — Deno mirror of src/config/crisisResources.ts
// (kept in sync by hand, same pattern as risk-keywords.ts / language-names.ts).
//
// Rules for this file:
// - Only countries with resources verified by a human are listed here.
// - Everything else falls back to an external, founder-approved directory.
// - Never add an entry without a source and a verification date.
// - Never fabricate a hotline number — an unverified guess here is a real
//   safety risk, not a cosmetic gap.

export interface CrisisLine {
  name: string;
  description: string;
  call?: string;
  text?: string;
  chatUrl?: string;
  hours: string;
}

export interface CrisisCountry {
  code: string;
  name: string;
  emergencyNumber: string;
  emergencyLabel: string;
  lines: CrisisLine[];
  source: string;
  lastVerified: string;
  nextReview: string;
}

/** Founder-approved external directory used for every country we have not verified. */
export const CRISIS_DIRECTORY = {
  name: "Find A Helpline",
  url: "https://findahelpline.com",
  description: "A free directory of verified helplines in over 130 countries.",
} as const;

export const CRISIS_COUNTRIES: CrisisCountry[] = [
  {
    code: "US",
    name: "United States",
    emergencyNumber: "911",
    emergencyLabel: "Emergency services",
    lines: [
      {
        name: "988 Suicide & Crisis Lifeline",
        description: "Free, confidential support for people in distress.",
        call: "988",
        text: "988",
        chatUrl: "https://988lifeline.org/chat/",
        hours: "24 hours, every day",
      },
    ],
    source: "https://988lifeline.org",
    lastVerified: "2026-08-29",
    nextReview: "2027-02-28",
  },
  {
    code: "GB",
    name: "United Kingdom",
    emergencyNumber: "999",
    emergencyLabel: "Emergency services",
    lines: [
      {
        name: "Samaritans",
        description: "Someone to talk to, whatever you are going through.",
        call: "116123",
        hours: "24 hours, every day",
      },
      {
        name: "Shout",
        description: "Text-based support if talking out loud feels like too much.",
        text: "85258",
        hours: "24 hours, every day",
      },
      {
        name: "NHS 111",
        description: "Urgent help that is not life-threatening. Choose the mental health option when you call.",
        call: "111",
        hours: "24 hours, every day",
      },
    ],
    source: "https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/",
    lastVerified: "2026-08-29",
    nextReview: "2027-02-28",
  },
];

export function findCrisisCountry(code: string | null | undefined): CrisisCountry | null {
  if (!code) return null;
  const upper = code.toUpperCase();
  return CRISIS_COUNTRIES.find((c) => c.code === upper) ?? null;
}

/**
 * Plain-text crisis-resource block for an AI system prompt: real verified
 * numbers for a known country, the safe directory link otherwise. Never
 * fabricates a number for an unverified country.
 */
export function buildCrisisResourceText(countryCode: string | null | undefined): string {
  const country = findCrisisCountry(countryCode);
  if (!country) {
    return `${CRISIS_DIRECTORY.name}: ${CRISIS_DIRECTORY.url} (${CRISIS_DIRECTORY.description})`;
  }
  const lines = country.lines
    .map((l) => {
      const contact = l.call ? `call ${l.call}` : l.text ? `text ${l.text}` : l.chatUrl ? `chat at ${l.chatUrl}` : "";
      return `${l.name}. ${contact} (${l.hours})`;
    })
    .join("\n");
  return `${country.emergencyLabel}: ${country.emergencyNumber} if you are in immediate danger.\n${lines}`;
}
