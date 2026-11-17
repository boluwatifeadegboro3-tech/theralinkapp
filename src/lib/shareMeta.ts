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
    description: 'Access crisis resources, emergency contacts, and immediate grounding techniques when you need support right away.',
  },
  '/become-therapist': {
    title: 'For Therapists',
    description: "Join Theralink's therapist network. Support clients between sessions with AI-powered session prep, assignable tools, and real-time insights. Free to apply.",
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
};

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function replaceTag(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`shareMeta: tag not found in index.html: ${pattern}`);
  return html.replace(pattern, replacement);
}

/** Return a copy of the built index.html carrying `route`'s own preview tags. */
export function renderRouteHtml(html: string, route: string, meta: ShareMeta): string {
  const fullTitle = escapeAttr(`${meta.title} | Theralink`);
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
