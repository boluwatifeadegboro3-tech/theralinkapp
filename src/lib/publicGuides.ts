/**
 * Public, search-indexable copies of Library reads. Each read gets its own
 * address (/library/<id>) and the build writes an HTML file for it with the
 * read's title, description and full text already inside, because crawlers
 * may not run the app's JavaScript. Personal tools and records stay private.
 *
 * Node-safe: imported by vite.config.ts, so only plain config imports here.
 */
import { HUMAN_HELP_FIRST } from '../config/humanHelpFirst';
import { LIBRARY_GUIDES, type LibraryGuide } from '../config/libraryGuides';
import { WELLBEING_TOPIC_GUIDES } from '../config/humanWellbeingMap';
import { SEARCH_PHRASE_GUIDES } from '../config/searchPhraseGuides';
import { SITE_ORIGIN, hintBelowPageWords, renderRouteHtml } from './shareMeta';
import { toLessonBlocks } from './lessonText';
import { formatGuideDate, guideUpdated, relatedGuides } from './guideSeo';

export const guidePath = (id: string) => `/library/${id}`;

/** Only ids that are safe URL slugs become public pages. */
export const PUBLIC_GUIDES: LibraryGuide[] = [...LIBRARY_GUIDES, ...SEARCH_PHRASE_GUIDES, ...WELLBEING_TOPIC_GUIDES].filter((g) => /^[a-z0-9-]+$/.test(g.id));

export const PUBLIC_GUIDE_ROUTES: string[] = PUBLIC_GUIDES.map((g) => guidePath(g.id));

function esc(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Readable article placed inside #root, laid out like the in-app reader
 * (src/pages/Library.tsx). It is shown at once instead of the loading screen,
 * and src/main.tsx swaps the app in when the same read is ready there.
 */
export function renderGuideArticle(g: LibraryGuide): string {
  const text = 'font-display text-[18px] leading-8 text-foreground/85';
  const heading = 'font-display text-[22px] text-foreground mb-3';
  const sections = g.sections.map((s) => `<section><h2 class="font-display text-[22px] text-foreground mb-2">${esc(s.heading)}</h2><div class="space-y-4">${toLessonBlocks(s.body).map((b) => b.kind === 'paragraph'
    ? `<p class="${text}">${esc(b.text)}</p>`
    : `<${b.ordered ? 'ol' : 'ul'} class="${b.ordered ? 'list-decimal' : 'list-disc'} space-y-2 pl-6 ${text}">${b.items.map((item) => `<li>${esc(item)}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`).join('')}</div></section>`).join('');
  const updated = guideUpdated(g);
  const faq = g.faq?.length ? `<section class="mt-10"><h2 class="${heading}">Common questions</h2>${g.faq.map((f) => `<h3 class="mt-4 text-[15.5px] font-semibold text-foreground">${esc(f.q)}</h3><p class="mt-1 text-[15.5px] leading-7 text-foreground/85">${esc(f.a)}</p>`).join('')}</section>` : '';
  const related = relatedGuides(g, PUBLIC_GUIDES);
  const relatedHtml = related.length ? `<section class="mt-10"><h2 class="${heading}">Related reads</h2><ul class="space-y-2.5">${related.map((r) => `<li><a class="font-semibold text-forest underline" href="${guidePath(r.id)}">${esc(r.title)}</a></li>`).join('')}</ul></section>` : '';
  const refs = g.references.length ? `<section class="mt-10 pt-6 border-t border-border"><h2 class="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">References</h2><ol class="space-y-2 list-decimal pl-5">${g.references.map((r) => `<li class="text-xs leading-5 text-muted-foreground">${esc(r)}</li>`).join('')}</ol></section>` : '';
  return `<article id="baked-guide" class="min-h-screen bg-background pb-28">`
    // Same bar and gutters as the app on wide screens, so the swap does not move the words.
    + `<div class="hidden h-[69px] items-center justify-center border-b border-border font-display text-xl text-foreground md:flex">Theralink</div><div class="lg:px-6 xl:px-8">`
    + `<header class="relative h-[330px] w-full overflow-hidden bg-forest sm:h-[380px]"><div class="absolute inset-x-0 bottom-0 mx-auto max-w-2xl px-5 pb-5 text-background"><p class="flex items-center gap-1.5 text-[13px] opacity-90">${g.minutes} min read</p><h1 class="mt-1.5 font-display text-[32px] leading-[1.1] tracking-tight md:text-[40px]">${esc(g.title)}</h1></div></header>`
    + `<div class="mx-auto w-full max-w-2xl px-5 py-6 sm:px-6 md:px-5"><section class="rounded-3xl border border-card-border bg-card p-4"><p class="font-display text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">In short</p><p class="mt-1.5 text-[16px] leading-7 text-foreground">${esc(g.summary)}</p><p class="mt-2 text-[12.5px] text-muted-foreground">Last updated <time datetime="${updated}">${formatGuideDate(updated)}</time></p></section>${HUMAN_HELP_FIRST.has(g.id) ? '<a class="mt-4 block rounded-full bg-destructive px-6 py-4 font-semibold text-destructive-foreground" href="/get-help">Get urgent human support</a>' : ''}`
    + `<div class="mt-8 space-y-8">${sections}</div>${faq}${relatedHtml}${refs}`
    + `<p class="mt-4 text-xs italic text-muted-foreground">For learning only. It does not replace advice from your therapist or doctor. If you are in danger now, visit <a class="underline" href="/get-help">Get help now</a>.</p><p class="mt-4"><a class="font-semibold text-forest underline" href="/library">More reads in the Theralink Library</a></p></div></div></article>`;
}

/** One read's text as its own small file, fetched when it is opened in the app. */
export const guideTextJson = ({ sections, references, faq, talkPrompt }: LibraryGuide) => JSON.stringify({ sections, references, faq, talkPrompt });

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
  html = html.replace(/<div id="root"([^>]*)><\/div>/, (_all, attrs) => `<div id="root"${attrs}>${renderGuideArticle(g)}</div>`);
  // The words are already here, so nothing covers them while the app loads.
  html = html.replace(/<div id="theralink-loader"[\s\S]*?<div class="tl-wordmark">[\s\S]*?<\/div>\s*<\/div>/, '');
  const text = JSON.stringify({ id: g.id, ...JSON.parse(guideTextJson(g)) }).replace(/</g, '\\u003c');
  return hintBelowPageWords(html).replace('</head>', () => `<script type="application/ld+json">${guideJsonLd(g)}</script>\n<script type="application/json" id="guide-text">${text}</script>\n</head>`);
}
