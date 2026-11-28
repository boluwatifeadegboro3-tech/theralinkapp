import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { WELLBEING_TOPIC_GUIDES, HUMAN_WELLBEING_MAP } from '@/config/humanWellbeingMap';
import { PUBLIC_GUIDES, PUBLIC_GUIDE_ROUTES, renderGuideHtml } from '../publicGuides';

const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8');
const robots = fs.readFileSync(path.resolve(__dirname, '../../../public/robots.txt'), 'utf8');

describe('public Library reads', () => {
  it('gives every Library read its own public address', () => {
    expect(PUBLIC_GUIDES.length).toBe(LIBRARY_GUIDES.length + WELLBEING_TOPIC_GUIDES.length);
    expect(new Set(PUBLIC_GUIDE_ROUTES).size).toBe(PUBLIC_GUIDE_ROUTES.length);
  });

  it('bakes the read text, its own address and a safety link into the page', () => {
    const g = PUBLIC_GUIDES[0];
    const html = renderGuideHtml(indexHtml, g);
    expect(html).toContain(`<link rel="canonical" href="https://theralinkapp.me/library/${g.id}" />`);
    expect(html).toContain(g.sections[0].heading.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
    expect(html).toContain('href="/get-help"');
    expect(html).toContain('"@type":"Article"');
  });

  it('gives every Wellbeing Map topic its own public read with a short description', () => {
    const topics = HUMAN_WELLBEING_MAP.reduce((n, a) => n + a.topics.length, 0);
    expect(WELLBEING_TOPIC_GUIDES).toHaveLength(topics);
    for (const g of WELLBEING_TOPIC_GUIDES) {
      expect(PUBLIC_GUIDE_ROUTES).toContain(`/library/${g.id}`);
      expect(g.summary.length).toBeLessThanOrEqual(160);
      expect(g.summary.length).toBeGreaterThan(20);
    }
  });

  it('does not block the Library from search engines', () => {
    expect(robots).not.toMatch(/Disallow: \/library/);
  });
});

import { WELLBEING_TOPIC_GUIDES as TOPIC_PAGES } from '@/config/humanWellbeingMap';
describe('detailed topic pages', () => {
  it('every topic page carries at least 700 words of reading', () => {
    for (const g of TOPIC_PAGES) {
      const words = g.sections.reduce((n, s) => n + s.body.split(/\s+/).length, 0);
      expect(words, g.id).toBeGreaterThanOrEqual(700);
    }
  });
});
