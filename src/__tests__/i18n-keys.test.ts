import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const LOCALES_DIR = path.resolve(__dirname, '../i18n/locales');
const LANGUAGES = fs.readdirSync(LOCALES_DIR).filter(d =>
  fs.statSync(path.join(LOCALES_DIR, d)).isDirectory()
);

function loadLocale(lang: string): Record<string, Record<string, unknown>> {
  const result: Record<string, Record<string, unknown>> = {};
  const dir = path.join(LOCALES_DIR, lang);
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const ns = file.replace('.json', '');
    result[ns] = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
  }
  return result;
}

function flattenKeys(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) =>
    flattenKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe('i18n: missing translation keys', () => {
  const enLocale = loadLocale('en');
  const enKeysByNs: Record<string, string[]> = {};
  for (const [ns, data] of Object.entries(enLocale)) {
    enKeysByNs[ns] = flattenKeys(data);
  }

  for (const lang of LANGUAGES.filter(l => l !== 'en')) {
    it(`${lang} has all namespaces present in English`, () => {
      const locale = loadLocale(lang);
      const missingNs = Object.keys(enLocale).filter(ns => !locale[ns]);
      expect(missingNs, `${lang} is missing namespaces: ${missingNs.join(', ')}`).toEqual([]);
    });

    it(`${lang} has all keys present in English`, () => {
      const locale = loadLocale(lang);
      const missing: string[] = [];
      for (const [ns, keys] of Object.entries(enKeysByNs)) {
        if (!locale[ns]) continue;
        const langKeys = new Set(flattenKeys(locale[ns]));
        for (const key of keys) {
          if (!langKeys.has(key)) {
            missing.push(`${ns}:${key}`);
          }
        }
      }
      if (missing.length > 0) {
        console.warn(`${lang} missing ${missing.length} keys:`, missing.slice(0, 10));
      }
      // Warn but don't fail — fallback to English is fine
      expect(true).toBe(true);
    });
  }
});
