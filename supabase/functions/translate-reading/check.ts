// Decides whether an automatic translation is safe to show. Kept apart from
// the function so the app's tests can run it.

export const MAX_TEXTS = 30;
export const MAX_CHARS = 8000;

/** Digit groups in any script, as plain digits: "٩٩٩" and "999" are equal. */
export function numbersIn(text: string): string[] {
  const plain = text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0)!;
    let zero = code;
    // Every script's ten digits sit together, starting at its zero.
    while (code - zero < 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero -= 1;
    return String(code - zero);
  });
  return plain.match(/\d+/g) ?? [];
}

/**
 * A translation may not lose a number (a phone line, a count of breaths) or
 * bring in a long one that the English does not have, and it has to be about
 * as long as a full translation would be.
 */
export function isFaithful(english: string, translation: unknown): translation is string {
  if (typeof translation !== "string" || !translation.trim()) return false;
  const wanted = numbersIn(english);
  const got = numbersIn(translation);
  if (wanted.some((n) => !got.includes(n))) return false;
  if (got.some((n) => n.length >= 3 && !wanted.includes(n))) return false;
  if (english.length > 60) {
    const ratio = translation.length / english.length;
    const compact = /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(translation);
    if (ratio < (compact ? 0.15 : 0.4) || ratio > 3.5) return false;
  }
  return true;
}

export function validRequest(body: unknown): body is { language: string; texts: string[] } {
  const b = body as { language?: unknown; texts?: unknown } | null;
  return typeof b?.language === "string" && Array.isArray(b.texts) && b.texts.length > 0 && b.texts.length <= MAX_TEXTS
    && b.texts.every((t) => typeof t === "string" && t.trim().length > 0)
    && (b.texts as string[]).reduce((sum, t) => sum + t.length, 0) <= MAX_CHARS;
}
