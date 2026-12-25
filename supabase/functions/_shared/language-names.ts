// Locale code -> English display name, shared by every edge function that
// needs to instruct an AI model to respond in the user's selected language.
//
// Mirrors src/lib/languages.ts's `name` field (Deno _shared files aren't
// importable into the Vite client bundle, so this copy is kept in sync by
// hand — update both together, same pattern as risk-keywords.ts /
// src/lib/riskDetection.ts).
export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  pt: "Portuguese",
  de: "German",
  ar: "Arabic",
  he: "Hebrew",
  zh: "Chinese",
  "zh-TW": "Chinese (Traditional)",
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
  no: "Norwegian",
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

/**
 * The known code behind the one the app sent: a device may say "fr-FR" or
 * "pt-PT", which are read as "fr" and "pt". Null when it is not one of ours.
 */
export function knownLanguage(code?: string | null): string | null {
  if (typeof code !== "string" || !code) return null;
  const known = (value: string) => Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES, value);
  const base = code.split("-")[0].toLowerCase();
  return known(code) ? code : known(base) ? base : null;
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
