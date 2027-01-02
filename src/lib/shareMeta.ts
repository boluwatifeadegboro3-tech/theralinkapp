/**
 * Link-preview tags for public pages.
 *
 * Social crawlers (WhatsApp, LinkedIn, Slack, Facebook, X) never run the
 * app's JavaScript, so they only ever see the HTML file they download. At
 * build time `vite.config.ts` writes one HTML copy per route below with
 * that route's own title, description and self-referencing URL baked in.
 *
 * Keep this file free of imports: the build config loads it in Node.
 */
export const SITE_ORIGIN = 'https://theralinkapp.me';

export interface ShareMeta {
  /** Page name, shown as "<title> | Theralink". */
  title: string;
  description: string;
}

export const PUBLIC_SHARE_META: Record<string, ShareMeta> = {
  '/auth': {
    title: 'Sign In or Create Account',
    description: 'Sign in to your Theralink account or create a new one to start your journey toward emotional regulation and mental clarity.',
  },
  '/get-help': {
    title: 'Get Help Now',
    description: 'Need help now? Find emergency and crisis contacts for your country, steps to stay safe in the next few minutes, and grounding techniques for right now.',
  },
  '/try': {
    title: 'Try It Now, No Account',
    description: 'Feeling panicky, low, angry, lonely or unable to sleep? Tap how you feel and do a few short guided steps. Free, with no account needed.',
  },
  '/become-therapist': {
    title: 'For Therapists',
    description: "Join Theralink's therapist network. Support clients between sessions with AI-powered session prep, assignable tools, and real-time insights. Free to apply.",
  },
  '/mental-health': {
    title: 'Mental health support: find what you are going through',
    description: 'Free, plain-English guides for overthinking, panic, overwhelm, sleep, loneliness, grief, burnout and many more life experiences, with routes to urgent human help.',
  },
  '/mental-health-app': {
    title: 'Mental health app for clients and therapists',
    description: 'What the Theralink mental health app offers: free check-ins, calming tools and guided programmes for clients, and between-session support tools for therapists.',
  },
  '/guide': {
    title: 'User guide',
    description: 'A complete walkthrough of everything Theralink offers. Therapeutic tools, guided programs, Thera AI, professional support, progress and more.',
  },
  '/contact': {
    title: 'Contact Us',
    description: 'Have a question about Theralink? Get in touch with our team. We usually reply within one business day.',
  },
  '/organisations': {
    title: 'Theralink for organizations',
    description: 'Private, structured mental wellbeing support for universities and workplaces, connected to professional care.',
  },
  '/clinical-evidence': {
    title: 'Clinical Evidence',
    description: 'The established psychological approaches and validated assessment tools that inform Theralink, with genuine research references.',
  },
  '/ai-transparency': {
    title: 'How Theralink uses AI',
    description: "A plain-English summary of where AI sits in Theralink, what it does, what it doesn't do, and where client text goes.",
  },
  '/privacy-policy': {
    title: 'Privacy Policy',
    description: 'Learn how Theralink collects, uses, and protects your personal data in accordance with UK GDPR and the Data Protection Act 2018.',
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'The terms for using Theralink, a digital wellbeing support tool for reflection and guided self-help. Theralink is not a therapy, medical or crisis service.',
  },
  '/dpa': {
    title: 'Data Processing Agreement',
    description: 'How Theralink processes personal data on behalf of therapists, in compliance with UK GDPR and the Data Protection Act 2018.',
  },
  '/safeguarding': {
    title: 'Safeguarding Policy',
    description: 'Theralink approach to safeguarding users at risk of harm, including crisis detection, escalation procedures, and duty of care.',
  },
  '/therapist-agreement': {
    title: 'Therapist Agreement',
    description: 'Terms governing the professional relationship between therapists and the Theralink platform.',
  },
  '/acceptable-use': {
    title: 'Acceptable Use Policy',
    description: 'Platform rules and expectations for all Theralink users, including prohibited conduct and enforcement.',
  },
  '/trust': {
    title: 'Trust Centre',
    description: 'Theralink Trust Centre: security, privacy, clinical evidence, AI transparency and GDPR compliance in one place.',
  },
  '/security-privacy': {
    title: 'Security & Privacy',
    description: 'How Theralink stores, encrypts and protects mental health information, who can access it, and how AI is used responsibly.',
  },
  '/security-faq': {
    title: 'Security FAQ',
    description: 'Answers to common questions about how Theralink stores, encrypts and protects your information.',
  },
  '/dpia': {
    title: 'Data Protection Impact Assessment',
    description: 'Theralink DPIA: data inventory, lawful basis, risks, and mitigations for processing mental-health support data under UK GDPR.',
  },
  '/official-theralink': {
    title: 'Official Theralink',
    description: 'How to confirm you are using the official Theralink website and contacting a real Theralink address.',
  },
  '/library': {
    title: 'Library: short reads on everyday mental wellbeing',
    description: 'Free, plain-English reads on anxiety, overthinking, pressure, sleep, grief, relationships, self-worth and more, with the published sources behind them.',
  },
  '/therapists': {
    title: 'Find a therapist',
    description: 'Browse vetted therapists on Theralink and request a session.',
  },
};

/** Pages listed in sitemap.xml: the homepage plus every public page above. */
export const SITEMAP_ROUTES: string[] = ['/', ...Object.keys(PUBLIC_SHARE_META)];

/**
 * The one URL a page should be indexed under. The host also serves a page at
 * `/x/` and `/x.html` (the build writes both copies), so those variants must
 * point back to `/x` rather than each claiming to be the original.
 */
export function canonicalPath(pathname: string): string {
  let p = pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

export function canonicalUrl(pathname: string): string {
  return `${SITE_ORIGIN}${canonicalPath(pathname)}`;
}

/** sitemap.xml for the public pages, written at build time. */
export function renderSitemap(routes: string[] = SITEMAP_ROUTES, lastmod: Record<string, string> = {}): string {
  const urls = routes.map((r) => `  <url>\n    <loc>${SITE_ORIGIN}${r === '/' ? '/' : r}</loc>${lastmod[r] ? `\n    <lastmod>${lastmod[r]}</lastmod>` : ''}\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Browser-tab title. Page names that already end in the brand are not given it twice. */
export function fullPageTitle(title: string): string {
  return `${title.replace(/\s*[|·]\s*Theralink\s*$/i, '')} | Theralink`;
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceTag(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`shareMeta: tag not found in index.html: ${pattern}`);
  return html.replace(pattern, replacement);
}

/** Return a copy of the built index.html carrying `route`'s own preview tags. */
export function renderRouteHtml(html: string, route: string, meta: ShareMeta): string {
  const fullTitle = escapeAttr(fullPageTitle(meta.title));
  const description = escapeAttr(meta.description);
  const url = `${SITE_ORIGIN}${route}`;
  let out = html;
  out = replaceTag(out, /<title>[^<]*<\/title>/, `<title>${fullTitle}</title>`);
  out = replaceTag(out, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`);
  out = replaceTag(out, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  out = replaceTag(out, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${fullTitle}" />`);
  out = replaceTag(out, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`);
  out = replaceTag(out, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${fullTitle}" />`);
  out = replaceTag(out, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${description}" />`);
  out = out.replace('</head>', `  <link rel="canonical" href="${url}" />\n  </head>`);
  return out;
}

/**
 * The "taking longer than usual" hint is a hidden recovery aid, not what a
 * page says. On pages that carry their own words it sits below them and out
 * of search snippets, so a crawler reads the page first.
 */
export function hintBelowPageWords(html: string): string {
  const hint = html.match(/<div id="tl-stuck-hint">[\s\S]*?<\/div>\s*/);
  if (!hint) return html;
  const moved = hint[0].trim().replace('<div id="tl-stuck-hint">', '<div id="tl-stuck-hint" data-nosnippet>');
  const out = html.replace(hint[0], '');
  // The first script after the page's words: the hint's button must exist before the script that wires it.
  const at = out.indexOf('<script', out.indexOf('<div id="root"'));
  return at < 0 ? html : `${out.slice(0, at)}${moved}\n    ${out.slice(at)}`;
}
