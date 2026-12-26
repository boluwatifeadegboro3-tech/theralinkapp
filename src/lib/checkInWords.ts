import type { TFunction } from 'i18next';

/** A saved 1 to 10 rating read back as a word; the number itself is never shown in someone's history. */
function scaleWord(value: number, kind: 'mood' | 'stress', t: TFunction): string {
  if (kind === 'mood') {
    return value <= 3 ? t('journalEntryPage.moodLow') : value <= 6 ? t('journalEntryPage.moodMixed') : t('journalEntryPage.moodSteady');
  }
  return value <= 3 ? t('journalEntryPage.stressLow') : value <= 6 ? t('journalEntryPage.stressNoticeable') : t('journalEntryPage.stressHigh');
}

/** Mood and stress as one readable line, e.g. "Mood was steady; Stress felt low". */
export function moodStressSentence(mood: number | null | undefined, stress: number | null | undefined, t: TFunction): string {
  const parts: string[] = [];
  if (mood != null) parts.push(t('journalEntryPage.moodSummary', { word: scaleWord(mood, 'mood', t) }));
  if (stress != null) parts.push(t('journalEntryPage.stressSummary', { word: scaleWord(stress, 'stress', t) }));
  return parts.join(t('journalEntryPage.summarySeparator'));
}
