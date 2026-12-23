import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import i18n from 'i18next';
import { dateLanguage, format, formatDistanceToNow } from '@/lib/dateFormat';
import { supportedLanguageCodes } from '@/lib/languages';

const wednesday = new Date(2026, 11, 23, 15, 5);
const others = supportedLanguageCodes.filter((code) => !code.startsWith('en'));

describe('dates follow the language chosen in the app', () => {
  let before: string;
  beforeAll(async () => {
    before = i18n.language;
    if (!i18n.isInitialized) await i18n.init({ lng: 'en', resources: {} });
  });
  afterAll(async () => { if (before) await i18n.changeLanguage(before); });

  it.each(others)('%s has its own day, month and "ago" words', async (code) => {
    await i18n.changeLanguage(code);
    const date = format(wednesday, 'EEEE d MMMM');
    expect(date).not.toMatch(/Wednesday/);
    expect(date).toContain('23');
    expect(wednesday.toLocaleDateString(dateLanguage(), { weekday: 'long' })).not.toMatch(/Wednesday/);
    const ago = formatDistanceToNow(Date.now() - 3 * 86_400_000, { addSuffix: true });
    expect(ago).not.toMatch(/ago|^-/);
    expect(formatDistanceToNow(Date.now() + 3 * 86_400_000, { addSuffix: true })).not.toBe(ago);
  });

  it('lets the phone choose the date order in English', async () => {
    await i18n.changeLanguage('en');
    expect(dateLanguage()).toBeUndefined();
    expect(format(wednesday, 'EEEE d MMMM')).toBe('Wednesday 23 December');
  });
});
