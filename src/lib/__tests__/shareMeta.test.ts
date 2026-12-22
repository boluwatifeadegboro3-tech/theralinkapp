import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { PUBLIC_SHARE_META, SITEMAP_ROUTES, canonicalPath, canonicalUrl, fullPageTitle, renderRouteHtml, renderSitemap } from '../shareMeta';

const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8');

describe('browser-tab titles', () => {
  it('name the brand once, whichever way the page wrote it', () => {
    expect(fullPageTitle('Library')).toBe('Library | Theralink');
    expect(fullPageTitle('Library · Theralink')).toBe('Library | Theralink');
    expect(fullPageTitle('Search | Theralink')).toBe('Search | Theralink');
    expect(fullPageTitle('Welcome to Theralink')).toBe('Welcome to Theralink | Theralink');
  });
});

describe('public page link previews', () => {
  it('gives every public page a unique title and description', () => {
    const titles = Object.values(PUBLIC_SHARE_META).map((m) => m.title);
    const descriptions = Object.values(PUBLIC_SHARE_META).map((m) => m.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('bakes the page URL, title and description into its own HTML copy', () => {
    const html = renderRouteHtml(indexHtml, '/terms', PUBLIC_SHARE_META['/terms']);
    expect(html).toContain('<meta property="og:url" content="https://theralinkapp.me/terms" />');
    expect(html).toContain('<link rel="canonical" href="https://theralinkapp.me/terms" />');
    expect(html).toContain('<meta property="og:title" content="Terms of Service | Theralink" />');
    expect(html).toContain('<title>Terms of Service | Theralink</title>');
    expect(html).not.toContain('content="https://theralinkapp.me/"');
    expect(html.match(/property="og:url"/g)).toHaveLength(1);
  });

  it('escapes quotes in descriptions', () => {
    const html = renderRouteHtml(indexHtml, '/x', { title: 'A "b"', description: 'it\'s "fine"' });
    expect(html).toContain('content="it\'s &quot;fine&quot;"');
  });

  it('keeps the homepage share URL pointing at the homepage', () => {
    expect(indexHtml).toContain('<meta property="og:url" content="https://theralinkapp.me/" />');
  });
});

describe('search indexing', () => {
  it('points /x/, /x.html and /x/index.html back to /x', () => {
    expect(canonicalPath('/terms')).toBe('/terms');
    expect(canonicalPath('/terms/')).toBe('/terms');
    expect(canonicalPath('/terms.html')).toBe('/terms');
    expect(canonicalPath('/terms/index.html')).toBe('/terms');
    expect(canonicalPath('/')).toBe('/');
    expect(canonicalPath('/index.html')).toBe('/');
    expect(canonicalUrl('/security/incident-response/')).toBe('https://theralinkapp.me/security/incident-response');
  });

  it('lists the homepage and every public page in the sitemap exactly once', () => {
    const xml = renderSitemap();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(SITEMAP_ROUTES.map((r) => `https://theralinkapp.me${r}`));
    expect(new Set(locs).size).toBe(locs.length);
    expect(locs).toContain('https://theralinkapp.me/');
  });

  // Robots rules are plain prefix matches (a trailing `$` anchors the end), so
  // `Disallow: /thera` would also block `/therapists`.
  it('never lists a page that robots.txt blocks', () => {
    const robots = fs.readFileSync(path.resolve(__dirname, '../../../public/robots.txt'), 'utf8');
    const blocked = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1]);
    const blocks = (rule: string, route: string) =>
      rule.endsWith('$') ? route === rule.slice(0, -1) : route.startsWith(rule);
    for (const route of SITEMAP_ROUTES) {
      expect(blocked.filter((rule) => blocks(rule, route)), route).toEqual([]);
    }
  });

  it('only lists routes the app actually serves', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../../App.tsx'), 'utf8');
    for (const route of Object.keys(PUBLIC_SHARE_META)) {
      expect(app, route).toMatch(new RegExp(`path: ["']${route.replace(/[/-]/g, '\\$&')}["'], element: <(?!Navigate)`));
    }
  });
});
