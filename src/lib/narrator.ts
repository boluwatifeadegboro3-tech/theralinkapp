/**
 * Languages the calm narrator voice (guide-narration) can pronounce. In any
 * other, it would read the words with the wrong sounds, so the person's own
 * device reads instead.
 */
const NARRATOR_LANGUAGES = new Set([
  'en', 'ar', 'da', 'de', 'el', 'es', 'fi', 'fil', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'ms', 'nl', 'pl', 'pt', 'ru', 'sv', 'ta', 'tr', 'uk', 'zh',
]);

export function narratorSpeaks(language: string): boolean {
  return NARRATOR_LANGUAGES.has(language.split('-')[0].toLowerCase());
}
