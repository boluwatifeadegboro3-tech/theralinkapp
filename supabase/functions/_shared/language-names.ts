// Locale code -> English display name, shared by every edge function that
// needs to instruct an AI model to respond in the user's selected language.
//
// One entry for every language in src/lib/languages.ts (a test compares them),
// named closely enough that a model writes the right kind of it.
export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  pt: "Brazilian Portuguese",
  "pt-PT": "European Portuguese",
  de: "German",
  ar: "Arabic",
  he: "Hebrew",
  zh: "Simplified Chinese",
  "zh-TW": "Traditional Chinese as written in Taiwan",
  hi: "Hindi",
  ja: "Japanese",
  ko: "Korean",
  ru: "Russian",
  tr: "Turkish",
  it: "Italian",
  nl: "Dutch",
  id: "Indonesian",
  vi: "Vietnamese",
  th: "Thai",
  pl: "Polish",
  uk: "Ukrainian",
  bn: "Bengali",
  ur: "Urdu",
  sw: "Swahili",
  yo: "Yoruba",
  ig: "Igbo",
  ha: "Hausa",
  sv: "Swedish",
  no: "Norwegian Bokmål",
  da: "Danish",
  fi: "Finnish",
  el: "Greek",
  fa: "Persian",
  ms: "Malay",
  fil: "Filipino",
  te: "Telugu",
  ne: "Nepali",
  ta: "Tamil",
};

/** Devices name some of our languages differently, as in src/lib/languages.ts. */
const DEVICE_NAMES: Record<string, string> = { nb: "no", nn: "no", tl: "fil", iw: "he", in: "id" };

/**
 * The known code behind the one the app sent: a device may say "fr-FR" or
 * "nb-NO", which are read as "fr" and "no". Null when it is not one of ours.
 */
export function knownLanguage(code?: string | null): string | null {
  if (typeof code !== "string" || !code) return null;
  const parts = code.slice(0, 35).toLowerCase().split(/[-_]/);
  if (parts[0] === "zh" && parts.some((part) => ["tw", "hk", "mo", "hant"].includes(part))) return "zh-TW";
  if (parts[0] === "pt" && parts.includes("pt", 1)) return "pt-PT";
  const base = DEVICE_NAMES[parts[0]] ?? parts[0];
  return Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES, base) ? base : null;
}

/**
 * Returns an empty string for English/unset (no instruction needed — the
 * model's default output is already English) and an explicit "respond in
 * this language" instruction otherwise, for appending to a system prompt.
 *
 * Pass `scopeNote` when the prompt's JSON response mixes human-facing text
 * with internal category values (enum-like fields matched elsewhere in the
 * app by their exact English string) — it's appended verbatim so only the
 * fields you name are translated, and everything else stays English.
 */
export function buildLanguageInstruction(code?: string | null, scopeNote?: string): string {
  // Only known locale codes produce an instruction; anything else is ignored
  // so request text can never be written into the system prompt.
  const known = knownLanguage(code);
  if (!known || known === "en") return "";
  const name = LANGUAGE_NAMES[known];
  const scope = scopeNote ? ` ${scopeNote}` : "";
  return `\n\n## Language\n**Important**: Respond entirely in ${name}. Keep the same tone and meaning — just written in ${name}.${scope}`;
}
