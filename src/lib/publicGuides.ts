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
import { formatGuideDate, guideUpdated, relatedGuides } from './guideSeo';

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
  const updated = guideUpdated(g);
  const faq = g.faq?.length ? `<h2>Common questions</h2>${g.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` : '';
  const related = relatedGuides(g, PUBLIC_GUIDES);
  const relatedHtml = related.length ? `<h2>Related reads</h2><ul>${related.map((r) => `<li><a href="${guidePath(r.id)}">${esc(r.title)}</a></li>`).join('')}</ul>` : '';
  const refs = g.references.length ? `<h2>References</h2><ol>${g.references.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>` : '';
  return `<article><h1>${esc(g.title)}</h1><p>Last reviewed <time datetime="${updated}">${formatGuideDate(updated)}</time></p><p>${esc(g.summary)}</p>${sections}${faq}${relatedHtml}${refs}<p>For learning only. It does not replace advice from your therapist or doctor. If you are in danger now, visit <a href="/get-help">Get help now</a>.</p><p><a href="/library">More reads in the Theralink Library</a></p></article>`;
}

export function guideJsonLd(g: LibraryGuide): string {
  const url = `${SITE_ORIGIN}${guidePath(g.id)}`;
  const article = {
    '@type': 'Article',
    headline: g.title,
    description: g.summary,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    dateModified: guideUpdated(g),
    author: { '@type': 'Organization', name: 'Theralink', url: SITE_ORIGIN },
    publisher: { '@type': 'Organization', name: 'Theralink', url: SITE_ORIGIN },
    citation: g.references,
  };
  const faq = g.faq?.length ? [{
    '@type': 'FAQPage',
    mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }] : [];
  const data = { '@context': 'https://schema.org', '@graph': [article, ...faq] };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Full HTML file for one public read. */
export function renderGuideHtml(indexHtml: string, g: LibraryGuide): string {
  let html = renderRouteHtml(indexHtml, guidePath(g.id), { title: g.title, description: g.summary });
  html = html.replace(/<div id="root"([^>]*)><\/div>/, `<div id="root"$1>${renderGuideArticle(g)}</div>`);
  return html.replace('</head>', `<script type="application/ld+json">${guideJsonLd(g)}</script>\n</head>`);
}
