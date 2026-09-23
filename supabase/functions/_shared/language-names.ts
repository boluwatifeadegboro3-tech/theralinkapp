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
  zh: "Chinese",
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
};

/**
 * Returns an empty string for English/unset (no instruction needed — the
 * model's default output is already English) and an explicit "respond in
 * this language" instruction otherwise, for appending to a system prompt.
 */
export function buildLanguageInstruction(code?: string | null): string {
  if (!code || code === "en") return "";
  const name = LANGUAGE_NAMES[code] || code;
  return `\n\n## Language\n**Important**: Respond entirely in ${name}. Keep the same tone and meaning — just written in ${name}.`;
}
