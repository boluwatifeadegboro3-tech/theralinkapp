import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { PUBLIC_GUIDES } from '../publicGuides';
import { PUBLIC_PAGE_ROUTES, libraryGroups, publicPageBody, renderPublicPageHtml } from '../publicPages';
import { PUBLIC_SHARE_META } from '../shareMeta';
import { THERAPIST_PRICING } from '../therapistSubscription';

const root = path.resolve(__dirname, '../../..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const filesUnder = (dir: string, ext: RegExp): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return entry.name === '__tests__' ? [] : filesUnder(full, ext);
  return ext.test(entry.name) ? [full] : [];
});

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Everything the app can say in English: its word lists and the words written in its screens. */
const appWords = tidy([
  ...filesUnder(path.join(root, 'src/i18n/locales/en'), /\.json$/).map((file) => JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8')), null, 1).replace(/\\"/g, '"')),
  ...filesUnder(path.join(root, 'src/pages'), /\.tsx$/).map((file) => fs.readFileSync(file, 'utf8')),
  ...filesUnder(path.join(root, 'src/components'), /\.tsx$/).map((file) => fs.readFileSync(file, 'utf8')),
].join('\n').replace(/\\'/g, "'").replace(/<\/?[a-z]+>/g, ''));

const decode = (html: string) => html.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
/** The pieces of text in a page, one per element. */
const textsIn = (html: string) => html.split(/<[^>]+>/).map((piece) => tidy(decode(piece))).filter(Boolean);
const readTitles = new Set(PUBLIC_GUIDES.map((g) => tidy(g.title)));
/** Prices are built from the same list the pricing page reads. */
const prices = new Set(['£0', `£${THERAPIST_PRICING.starter_monthly.amount}`, `£${THERAPIST_PRICING.pro_monthly.amount}`]);

/**
 * True when the app says this. Headings are often written in two or three
 * parts (one part in italics), so a text may also be made of up to three
 * pieces the app says, each at least six letters long.
 */
function appSays(text: string, parts = 3): boolean {
  if (appWords.includes(text) || readTitles.has(text)) return true;
  if (parts < 2) return false;
  const words = text.split(' ');
  for (let at = 1; at < words.length; at++) {
    const first = words.slice(0, at).join(' ');
    if (first.length >= 6 && appWords.includes(first) && appSays(words.slice(at).join(' '), parts - 1)) return true;
  }
  return false;
}

describe('readable copies of the public pages', () => {
  it.each(PUBLIC_PAGE_ROUTES)('%s says only what the app itself says', (route) => {
    const unknown = textsIn(publicPageBody(route)).filter((text) => !appSays(text) && !prices.has(text));
    expect(unknown).toEqual([]);
  });

  it.each(PUBLIC_PAGE_ROUTES)('%s has one main heading, its own title and description', (route) => {
    const html = renderPublicPageHtml(indexHtml, route);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/<meta name="description"/g)).toHaveLength(1);
    if (route !== '/') {
      expect(html).toContain(`<title>${PUBLIC_SHARE_META[route].title.replace(/&/g, '&amp;')} | Theralink</title>`);
      expect(html).toContain(`<link rel="canonical" href="https://theralinkapp.me${route}" />`);
    }
  });

  it('gives every page a different title and main heading', () => {
    const pages = PUBLIC_PAGE_ROUTES.map((route) => renderPublicPageHtml(indexHtml, route));
    const titles = pages.map((html) => html.match(/<title>([^<]*)<\/title>/)?.[1]);
    const headings = pages.map((html) => html.match(/<h1>([^<]*)<\/h1>/)?.[1]);
    expect(new Set(titles).size).toBe(PUBLIC_PAGE_ROUTES.length);
    expect(new Set(headings).size).toBe(PUBLIC_PAGE_ROUTES.length);
  });

  it('links the Library page to every published read, once, under a named topic', () => {
    const body = publicPageBody('/library');
    const linked = [...body.matchAll(/href="\/library\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(linked.sort()).toEqual(PUBLIC_GUIDES.map((g) => g.id).sort());
    for (const group of libraryGroups()) expect(group.label).toBeTruthy();
  });

  it('describes the directory without any therapist or client details', () => {
    const body = publicPageBody('/therapists');
    expect(body).not.toMatch(/\/therapists\/[^"]/);
    expect(body).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    expect(body).not.toMatch(/\b(Mr|Mrs|Ms|Miss|Dr)\b/);
    expect(body).not.toMatch(/@/);
  });

  it('keeps the loading mark over the words until the app has drawn the page', () => {
    const html = renderPublicPageHtml(indexHtml, '/trust');
    expect(html).toContain('<main data-tl-splash="true">');
    expect(html).toContain('id="theralink-loader"');
    expect(html.indexOf('id="tl-stuck-hint"')).toBeGreaterThan(html.indexOf('<main data-tl-splash="true">'));
    expect(html.match(/id="tl-stuck-hint"/g)).toHaveLength(1);
    // The hint's Try again button must exist before the script that wires it.
    expect(html.indexOf('id="tl-stuck-retry"')).toBeLessThan(html.indexOf("getElementById('tl-stuck-retry')"));
  });

  it('puts the hidden hint after the words in a built page, where the app file is named in the head', () => {
    const built = indexHtml.replace(/\s*<script type="module"[^>]*><\/script>/, '').replace('</head>', '<script type="module" crossorigin src="/assets/index-x.js"></script></head>');
    for (const route of PUBLIC_PAGE_ROUTES) {
      const html = renderPublicPageHtml(built, route);
      expect(html.indexOf('id="tl-stuck-hint"')).toBeGreaterThan(html.indexOf('</main>'));
      expect(html.indexOf('id="tl-stuck-retry"')).toBeLessThan(html.indexOf("getElementById('tl-stuck-retry')"));
    }
  });

  it('clears the homepage words on every other address that file answers', () => {
    const home = renderPublicPageHtml(indexHtml, '/');
    expect(home).toContain("if(at!=='/'&&at!=='/index.html')");
    expect(home).not.toContain('rel="canonical"');
    expect(renderPublicPageHtml(indexHtml, '/contact')).not.toContain("at!=='/'");
  });
});
