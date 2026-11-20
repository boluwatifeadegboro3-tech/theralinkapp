import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// TherapistOnboarding shows the free-text "Other" field by matching the LAST
// entry of the translated challenges list, not the English word "Other".
// That only works while every locale keeps the same entries in the same order.
const LOCALES_DIR = path.resolve(__dirname, '../i18n/locales');
const LANGUAGES = fs.readdirSync(LOCALES_DIR).filter((d) =>
  fs.statSync(path.join(LOCALES_DIR, d)).isDirectory(),
);

function challengesFor(lang: string): unknown {
  const file = path.join(LOCALES_DIR, lang, 'therapist.json');
  return JSON.parse(fs.readFileSync(file, 'utf-8'))?.onboarding?.arrays?.challenges;
}

describe('therapist onboarding: "Other" challenge option', () => {
  const en = challengesFor('en') as string[];

  it('is the last English entry', () => {
    expect(en[en.length - 1]).toBe('Other');
  });

  for (const lang of LANGUAGES) {
    it(`${lang} keeps the same number of challenge options as English`, () => {
      const list = challengesFor(lang);
      expect(Array.isArray(list)).toBe(true);
      expect((list as string[]).length).toBe(en.length);
    });
  }
});
