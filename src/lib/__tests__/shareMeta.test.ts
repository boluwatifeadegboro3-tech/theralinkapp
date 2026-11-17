import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { PUBLIC_SHARE_META, renderRouteHtml } from '../shareMeta';

const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8');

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
