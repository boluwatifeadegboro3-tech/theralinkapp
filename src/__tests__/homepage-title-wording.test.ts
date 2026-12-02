import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(__dirname, '../..');
const EN_COMMON = path.join(ROOT, 'src/i18n/locales/en/common.json');
const INDEX_HTML = path.join(ROOT, 'index.html');
const LLMS_TXT = path.join(ROOT, 'public/llms.txt');

// Client-first positioning (Dec 2026): one promise, the same everywhere crawlers read it.
const PHRASE = 'Help for hard moments, and care between sessions';

function seoLandingTitle(): string {
  const common = JSON.parse(fs.readFileSync(EN_COMMON, 'utf-8'));
  return common.seo.landing.title as string;
}

function staticTitle(): string {
  const html = fs.readFileSync(INDEX_HTML, 'utf-8');
  return /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
}

describe('homepage positioning wording', () => {
  it('uses the positioning wording in the search-result title', () => {
    expect(seoLandingTitle()).toBe(PHRASE);
  });

  it('uses the same wording in the page title served to crawlers', () => {
    expect(staticTitle()).toContain(PHRASE);
  });

  it('never says "modern therapy" in the wording crawlers read', () => {
    const files = [INDEX_HTML, LLMS_TXT, EN_COMMON];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf-8');
      expect(
        text.toLowerCase().includes('modern therapy'),
        `${path.relative(ROOT, file)} still says "modern therapy"`,
      ).toBe(false);
    }
  });
});
