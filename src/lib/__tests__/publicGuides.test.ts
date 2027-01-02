import { MERGED_READS } from '../retired';
import { LOW_MOOD_READS } from '@/config/lowMoodReads';
import { STRESS_READS } from '@/config/stressReads';
import { RELATIONSHIP_READS } from '@/config/relationshipReads';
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
    expect(PUBLIC_GUIDES.length).toBe(LIBRARY_GUIDES.length + SEARCH_PHRASE_GUIDES.length + WELLBEING_TOPIC_GUIDES.length);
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
    // A topic whose read was merged opens the read it joined instead, and some are written in a set of their own.
    const merged = HUMAN_WELLBEING_MAP.flatMap((a) => a.topics.map((t) => `wellbeing-${a.id}-${t.title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-')}`)).filter((id) => MERGED_READS[id] || [...LOW_MOOD_READS, ...STRESS_READS, ...RELATIONSHIP_READS].some((g) => g.id === id)).length;
    const topics = HUMAN_WELLBEING_MAP.reduce((n, a) => n + a.topics.length, 0) - merged;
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

import { SEARCH_PHRASE_GUIDES } from '@/config/searchPhraseGuides';
import { LANDING_ROUTES, renderLandingHtml } from '@/lib/publicLandings';
import { SITEMAP_ROUTES } from '@/lib/shareMeta';

describe('search-phrase reads and landing pages', () => {
  it('gives each search-phrase read a public address', () => {
    expect(PUBLIC_GUIDE_ROUTES).toContain('/library/how-to-stop-overthinking');
    expect(PUBLIC_GUIDE_ROUTES).toContain('/library/what-to-do-during-sensory-overload');
    for (const g of SEARCH_PHRASE_GUIDES) expect(g.sections[g.sections.length - 1]?.body).toContain('Get help now');
  });
  it('lists /mental-health and /get-help in the sitemap with structured data', () => {
    for (const r of LANDING_ROUTES) {
      expect(SITEMAP_ROUTES).toContain(r);
      const html = renderLandingHtml(indexHtml, r);
      expect(html).toContain('application/ld+json');
      expect(html).toContain(`https://theralinkapp.me${r}"`);
    }
  });
});

import { relatedGuides, LIBRARY_LAST_REVIEWED } from '@/lib/guideSeo';
import { renderSitemap } from '@/lib/shareMeta';

describe('search extras on every read', () => {
  it('links each read to related reads on the same subject', () => {
    const g = PUBLIC_GUIDES.find((x) => x.id === 'racing-mind-at-night')!;
    const related = relatedGuides(g, PUBLIC_GUIDES);
    expect(related.length).toBeGreaterThanOrEqual(3);
    expect(related.map((r) => r.id)).not.toContain(g.id);
    expect(related.every((r) => r.category === 'sleep' || (r.alsoIn ?? []).some((a) => a.category === 'sleep') || /sleep|stress/i.test(`${r.title} ${r.summary}`))).toBe(true);
    const html = renderGuideHtml(indexHtml, g);
    expect(html).toMatch(/<h2[^>]*>Related reads<\/h2>/);
    expect(html).toContain(`href="/library/${related[0].id}"`);
  });

  it('shows the review date and marks up common questions', () => {
    const g = PUBLIC_GUIDES.find((x) => x.id === 'how-to-stop-overthinking')!;
    const html = renderGuideHtml(indexHtml, g);
    expect(html).toContain(`datetime="${g.updated}"`);
    expect(html).toContain('"dateModified":"' + g.updated + '"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toMatch(/<h2[^>]*>Common questions<\/h2>/);
  });

  it('every search-phrase read answers common questions and ends with human help', () => {
    expect(SEARCH_PHRASE_GUIDES.length).toBeGreaterThanOrEqual(36);
    for (const g of SEARCH_PHRASE_GUIDES) {
      expect(g.faq?.length, g.id).toBeGreaterThanOrEqual(2);
      expect(g.summary.length, g.id).toBeLessThanOrEqual(160);
      expect(g.sections[g.sections.length - 1].body, g.id).toContain('Get help now');
    }
  });

  it('the sitemap carries a last-modified date for reads', () => {
    const xml = renderSitemap(['/library/how-to-stop-overthinking'], { '/library/how-to-stop-overthinking': LIBRARY_LAST_REVIEWED });
    expect(xml).toContain(`<lastmod>${LIBRARY_LAST_REVIEWED}</lastmod>`);
  });
});
