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
  if (!code || code === "en" || !Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES, code)) return "";
  const name = LANGUAGE_NAMES[code];
  const scope = scopeNote ? ` ${scopeNote}` : "";
  return `\n\n## Language\n**Important**: Respond entirely in ${name}. Keep the same tone and meaning — just written in ${name}.${scope}`;
}
