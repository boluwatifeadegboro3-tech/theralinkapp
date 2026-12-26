import { describe, it, expect } from 'vitest';
import { quickSummary } from '../CheckinCard';

const t = ((key: string, o?: any) => (o?.defaultValue ?? key).replace('journalEntryPage.moodSummary', `Mood was ${o?.word}`).replace('journalEntryPage.', '')) as any;

describe('quick check-in summary', () => {
  it('shows what a quick check-in saved in words, never a score, instead of "nothing written"', () => {
    expect(quickSummary({ id: '1', created_at: '', mood_int: 6, mood_words: ['calm', 'tired'] }, t)).toBe('Mood was moodMixed · Calm, Tired');
  });
  it('is empty when nothing was saved', () => {
    expect(quickSummary({ id: '1', created_at: '' }, t)).toBe('');
  });
});
