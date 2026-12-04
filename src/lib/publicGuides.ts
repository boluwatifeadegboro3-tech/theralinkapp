/**
 * Public, search-indexable copies of Library reads. Each read gets its own
 * address (/library/<id>) and the build writes an HTML file for it with the
 * read's title, description and full text already inside, because crawlers
 * may not run the app's JavaScript. Personal tools and records stay private.
 *
 * Node-safe: imported by vite.config.ts, so only plain config imports here.
 */
import { LIBRARY_GUIDES, type LibraryGuide } from '../config/libraryGuides';
import { WELLBEING_TOPIC_GUIDES } from '../config/humanWellbeingMap';
import { SEARCH_PHRASE_GUIDES } from '../config/searchPhraseGuides';
import { SITE_ORIGIN, renderRouteHtml } from './shareMeta';
import { toLessonBlocks } from './lessonText';

export const guidePath = (id: string) => `/library/${id}`;

/** Only ids that are safe URL slugs become public pages. */
export const PUBLIC_GUIDES: LibraryGuide[] = [...LIBRARY_GUIDES, ...SEARCH_PHRASE_GUIDES, ...WELLBEING_TOPIC_GUIDES].filter((g) => /^[a-z0-9-]+$/.test(g.id));

export const PUBLIC_GUIDE_ROUTES: string[] = PUBLIC_GUIDES.map((g) => guidePath(g.id));

function esc(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Readable article markup placed inside #root; React replaces it on load. */
export function renderGuideArticle(g: LibraryGuide): string {
  const sections = g.sections.map((s) => `<h2>${esc(s.heading)}</h2>${toLessonBlocks(s.body).map((b) => b.kind === 'paragraph'
    ? `<p>${esc(b.text)}</p>`
    : `<${b.ordered ? 'ol' : 'ul'}>${b.items.map((item) => `<li>${esc(item)}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`).join('')}`).join('');
  const refs = g.references.length ? `<h2>References</h2><ol>${g.references.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>` : '';
  return `<article><h1>${esc(g.title)}</h1><p>${esc(g.summary)}</p>${sections}${refs}<p>For learning only. It does not replace advice from your therapist or doctor. If you are in danger now, visit <a href="/get-help">Get help now</a>.</p><p><a href="/library">More reads in the Theralink Library</a></p></article>`;
}

export function guideJsonLd(g: LibraryGuide): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.summary,
    url: `${SITE_ORIGIN}${guidePath(g.id)}`,
    inLanguage: 'en',
    isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'Theralink', url: SITE_ORIGIN },
    citation: g.references,
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Full HTML file for one public read. */
export function renderGuideHtml(indexHtml: string, g: LibraryGuide): string {
  let html = renderRouteHtml(indexHtml, guidePath(g.id), { title: g.title, description: g.summary });
  html = html.replace(/<div id="root"([^>]*)><\/div>/, `<div id="root"$1>${renderGuideArticle(g)}</div>`);
  return html.replace('</head>', `<script type="application/ld+json">${guideJsonLd(g)}</script>\n</head>`);
}
