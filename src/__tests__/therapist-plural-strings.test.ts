import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import i18next from 'i18next';

const LOCALES_DIR = path.resolve(__dirname, '../i18n/locales');
const LANGUAGES = fs.readdirSync(LOCALES_DIR).filter((d) =>
  fs.statSync(path.join(LOCALES_DIR, d)).isDirectory(),
);
const load = (lang: string) =>
  JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, lang, 'therapist.json'), 'utf-8'));

async function instance(lang: string) {
  const i = i18next.createInstance();
  await i.init({
    lng: lang,
    fallbackLng: 'en',
    resources: { [lang]: { therapist: load(lang) }, en: { therapist: load('en') } },
    ns: ['therapist'],
    defaultNS: 'therapist',
    interpolation: { escapeValue: false },
  });
  return i;
}

describe('therapist plural strings', () => {
  it('English picks singular and plural forms by count', async () => {
    const i = await instance('en');
    expect(i.t('clientOverviewInsights.basedOn', { count: 1, range: 30 })).toBe(
      'Based on 1 shared check-in in the last 30 days.',
    );
    expect(i.t('clientOverviewInsights.basedOn', { count: 4, range: 30 })).toBe(
      'Based on 4 shared check-ins in the last 30 days.',
    );
    expect(i.t('sessionRequestsCard.timesProposed', { count: 1 })).toBe('1 time proposed');
    expect(i.t('sessionRequestsCard.timesProposed', { count: 3 })).toBe('3 times proposed');
  });

  // The old strings appended an English "s" via a {{plural}} variable, which no
  // longer exists; any leftover placeholder would render literally.
  for (const lang of LANGUAGES) {
    it(`${lang} renders both strings without a leftover {{plural}} for any count`, async () => {
      const i = await instance(lang);
      for (const count of [0, 1, 2, 3, 5, 11, 21, 100]) {
        for (const key of ['clientOverviewInsights.basedOn', 'sessionRequestsCard.timesProposed']) {
          const out = i.t(key, { count, range: 30 });
          expect(out).not.toMatch(/\{\{|\}\}/);
          expect(out).not.toBe(key);
        }
      }
    });
  }
});
