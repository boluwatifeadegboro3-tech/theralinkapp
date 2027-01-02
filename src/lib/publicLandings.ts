/**
 * Readable HTML + structured data for the /mental-health and /get-help
 * landing pages, baked in at build time for crawlers. Node-safe.
 */
import { SEARCH_PHRASE_GUIDES } from '../config/searchPhraseGuides';
import { WORRY_READS } from '../config/worryReads';
import { LOW_MOOD_READS } from '../config/lowMoodReads';
import { STRESS_READS } from '../config/stressReads';
import { RELATIONSHIP_READS } from '../config/relationshipReads';
import { HUMAN_WELLBEING_MAP, WELLBEING_TOPIC_GUIDES } from '../config/humanWellbeingMap';
import { PUBLIC_SHARE_META, SITE_ORIGIN, hintBelowPageWords, renderRouteHtml } from './shareMeta';

export const LANDING_ROUTES = ['/mental-health', '/get-help'] as const;

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (d: unknown) => JSON.stringify(d).replace(/</g, '\\u003c');

/** First topic guide id for each wellbeing area, for linking. */
export function areaLinks() {
  return HUMAN_WELLBEING_MAP.map((area) => ({
    area,
    topics: WELLBEING_TOPIC_GUIDES.filter((g) => g.id.startsWith(`wellbeing-${area.id}-`)),
  }));
}

function mentalHealthBody(): string {
  const phrases = [...SEARCH_PHRASE_GUIDES, ...WORRY_READS, ...LOW_MOOD_READS, ...STRESS_READS, ...RELATIONSHIP_READS].map((g) => `<li><a href="/library/${g.id}">${esc(g.title)}</a> — ${esc(g.summary)}</li>`).join('');
  const areas = areaLinks().map(({ area, topics }) => `<h3>${esc(area.title)}</h3><ul>${topics.map((t) => `<li><a href="/library/${t.id}">${esc(t.title)}</a></li>`).join('')}</ul>`).join('');
  return `<main><h1>Mental health support: find what you are going through</h1><p>Free, plain-English guides for everyday struggles and life experiences. Read without signing up. These guides are for learning, not diagnosis.</p><p>If you are in danger now, <a href="/get-help">get help now</a>.</p><h2>Common questions people search</h2><ul>${phrases}</ul><h2>Explore by area of life</h2>${areas}<p><a href="/library">Browse the full Theralink Library</a></p></main>`;
}

function getHelpBody(): string {
  return `<main><h1>Get help now</h1><p>If you or someone else is in immediate danger, call your local emergency number now.</p><h2>Find a crisis line for your country</h2><p>Choose your country on this page to see emergency and crisis contacts. Theralink does not guess your location.</p><h2>For the next few minutes</h2><ul><li>Move away from anything you could use to hurt yourself, if you can.</li><li>Go to, or call, someone you trust and tell them how you feel.</li><li>Breathe slowly, with the out-breath longer than the in-breath.</li><li>Name five things you can see and three things you can hear.</li></ul><h2>Not an emergency service</h2><p>Theralink is a support app, not a crisis or emergency service, and nobody monitors entries in real time. Please contact emergency services or a crisis line for urgent help.</p><p><a href="/mental-health">Mental health guides</a></p></main>`;
}

export function landingJsonLd(route: (typeof LANDING_ROUTES)[number]): string {
  const meta = PUBLIC_SHARE_META[route];
  const url = `${SITE_ORIGIN}${route}`;
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Theralink', item: `${SITE_ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: meta.title, item: url }] };
  if (route === '/mental-health') {
    const items = [...SEARCH_PHRASE_GUIDES, ...WORRY_READS, ...LOW_MOOD_READS, ...STRESS_READS, ...RELATIONSHIP_READS, ...WELLBEING_TOPIC_GUIDES];
    return json({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: meta.title, description: meta.description, url, inLanguage: 'en', isAccessibleForFree: true, breadcrumb: crumbs, mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_ORIGIN}/library/${g.id}`, name: g.title })) } });
  }
  return json({ '@context': 'https://schema.org', '@type': 'WebPage', name: meta.title, description: meta.description, url, inLanguage: 'en', breadcrumb: crumbs, publisher: { '@type': 'Organization', name: 'Theralink', url: SITE_ORIGIN } });
}

export function renderLandingHtml(indexHtml: string, route: (typeof LANDING_ROUTES)[number]): string {
  let html = renderRouteHtml(indexHtml, route, PUBLIC_SHARE_META[route]);
  const body = route === '/mental-health' ? mentalHealthBody() : getHelpBody();
  html = html.replace(/<div id="root"([^>]*)><\/div>/, `<div id="root"$1>${body}</div>`);
  return hintBelowPageWords(html).replace('</head>', `<script type="application/ld+json">${landingJsonLd(route)}</script>\n</head>`);
}
