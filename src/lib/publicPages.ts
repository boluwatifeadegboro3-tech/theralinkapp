/**
 * Readable copies of the public pages that are not Library reads: the
 * homepage, the Library's list, Find a therapist, For therapists and the
 * other pages a visitor can open without an account. Search engines and AI
 * assistants often do not run the app, so the build writes each page's own
 * words into its HTML file, as it does for /library/<id> (publicGuides.ts).
 *
 * Every sentence here is one the page itself shows. When a page's words
 * change, change them here too: publicPages.test.ts fails when they differ.
 * No therapist's details, client information, figures or reviews belong here.
 *
 * Node-safe: imported by vite.config.ts, so only plain config imports here.
 */
import { LIBRARY_GUIDE_CATEGORIES, type LibraryGuideCategory } from '../config/libraryGuides';
import tracksWords from '../i18n/locales/en/tracks.json';
import { PUBLIC_GUIDES, guidePath } from './publicGuides';
import { PUBLIC_SHARE_META, hintBelowPageWords, renderRouteHtml } from './shareMeta';
import { THERAPIST_PRICING } from './therapistSubscription';

export const PUBLIC_PAGE_ROUTES = [
  '/', '/library', '/therapists', '/become-therapist', '/try',
  '/organisations', '/mental-health-app', '/guide', '/trust', '/contact',
] as const;
export type PublicPageRoute = (typeof PUBLIC_PAGE_ROUTES)[number];

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const h1 = (text: string) => `<h1>${esc(text)}</h1>`;
const h2 = (text: string) => `<h2>${esc(text)}</h2>`;
const p = (text: string) => `<p>${esc(text)}</p>`;
const a = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`;
const ul = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
/** A short name with the sentence that explains it. */
const pair = (title: string, body: string) => `<h3>${esc(title)}</h3>${p(body)}`;
const pairs = (items: [string, string][]) => ul(items.map(([title, body]) => pair(title, body)));

/** One therapist plan: its name, who it is for and the price the pricing page shows. */
const plan = (name: string, limit: string, price: string, monthly = false) =>
  `<strong>${esc(name)}</strong> ${esc(limit)} <span>${esc(price)}</span>${monthly ? '<span>/month</span>' : ''}`;

/** The links at the foot of the public pages. */
const foot = `<nav>${ul([
  a('/mental-health-app', 'About the app'),
  a('/mental-health', 'Mental health guides'),
  a('/guide', 'User guide'),
  a('/get-help', 'Crisis support'),
  a('/become-therapist', 'Become a therapist'),
  a('/trust', 'Trust Centre'),
  a('/privacy-policy', 'Privacy Policy'),
  a('/terms', 'Terms of Use'),
])}</nav>`;

function home(): string {
  return h1('Mental wellbeing support, always within reach.')
    + p('Help for a hard moment, one small step each day, and a way to stay close to your therapist.')
    + `<p>${a('/onboarding', 'Start free')} ${a('/try', 'Try it now, no account')}</p>`
    + h2("You've held it in long enough.")
    + pairs([
      ["It's all too much.", "Let's get through the next two minutes together. One small step, then the next."],
      ["I'm fine.", "You don't have to be fine here. Say it as it is. You choose who sees it."],
      ["I don't know what's wrong.", 'Start with how today feels. We help you find what sits underneath, and one thing to do about it.'],
    ])
    + h2("Whatever you're carrying.")
    + ul(['Anxiety', 'Sleep', 'Low mood', 'Heartbreak'].map(esc))
    + `<p>${a('/get-help', 'Need help now? Get crisis support')}</p>`
    + h2("Here's what helps.")
    + pairs([
      ["When it's too much", 'Help for the next few minutes, day or night.'],
      ['For today', "A few small things to do, chosen around what you're going through."],
      ['With your therapist', 'Sessions, messages and your plan in one place. Bring your own, or find one here.'],
    ])
    + h2('Your thoughts are yours. Full stop.')
    + ul(['Encrypted. Never used to train AI.', 'You choose who sees it.', 'Delete it any time.'].map(esc))
    + `<p>${a('/trust', 'How we protect you')}</p>`
    + ul([
      `${a('/become-therapist', 'For therapists')} ${esc('See how clients are doing between sessions.')}`,
      `${a('/organisations', 'For organisations')} ${esc('Real support for staff and students.')}`,
    ])
    + h2("You don't have to carry it alone.")
    + p('Free for you. Not a trial.')
    + p('No card. No adverts.')
    + foot;
}

/** Every published read, under the Library topic it belongs to. */
export function libraryGroups(): { category: LibraryGuideCategory; label: string; reads: { id: string; title: string }[] }[] {
  const labels = tracksWords.libraryPage.categories as Record<string, string>;
  return LIBRARY_GUIDE_CATEGORIES.map((category) => ({
    category,
    label: labels[category],
    reads: PUBLIC_GUIDES.filter((g) => g.category === category).map(({ id, title }) => ({ id, title })),
  })).filter((group) => group.reads.length > 0);
}

function library(): string {
  return h1('Library')
    + p("Short reads for what you're going through.")
    + libraryGroups().map((group) => h2(group.label) + ul(group.reads.map((read) => a(guidePath(read.id), read.title)))).join('')
    + `<p>${a('/get-help', 'Get support now')}</p>`;
}

/** How the directory works, in the words its own screens use. Never a person's details. */
function therapists(): string {
  return h1('Find a therapist')
    + p("You don't have to do this alone.")
    + pair('Help me choose', 'Three quick questions to find a good fit.')
    + h2('Therapists on Theralink')
    + p("Every therapist's credentials are checked.")
    + ul([
      esc('View profile'),
      esc('Request a session'),
      esc("They'll reply by email. Usually within a few days."),
    ])
    + h2('Directories')
    + p('Directories check their own members. Theralink is not a crisis service.')
    + `<p>${esc('In crisis right now?')} ${a('/get-help', 'Get help now')}</p>`
    + `<p>${a('/become-therapist', 'Become a therapist')}</p>`;
}

function becomeTherapist(): string {
  return h1('Know how their week went, before they sit down.')
    + p('Clients check in between sessions. You get a two-minute summary. Nothing extra to fill in.')
    + p('Free to apply · About 10 minutes')
    + h2('Less admin, not more.')
    + pairs([
      ['Walk in prepared', 'Their week, summarised before each session.'],
      ['Be found', 'People looking for help can find you.'],
      ['Your rates, your hours', 'Set your fee and schedule. Keep your earnings.'],
      ['Verified network', "Every therapist's credentials are checked."],
    ])
    + h2('From application to first client')
    + pairs([
      ['Apply', 'Your credentials and background. About 10 minutes.'],
      ['Review', 'We check your application, usually within 24 hours.'],
      ['Start', 'Open your console and invite clients.'],
    ])
    + h2('What you need')
    + ul([
      'Licensed therapist, counsellor or psychologist',
      'Credentials from a recognised institution',
      'At least 2 years of clinical experience',
      'Able to offer remote sessions',
    ].map(esc))
    + h2('Start free. Upgrade as you grow.')
    + ul([
      plan('Free', 'Up to 3 clients', '£0'),
      plan('Starter', 'Up to 10 clients', `£${THERAPIST_PRICING.starter_monthly.amount}`, true),
      plan('Pro', 'Unlimited clients, moderator programme', `£${THERAPIST_PRICING.pro_monthly.amount}`, true),
    ])
    + p('Every plan: full console, tools, progress tracking and AI session prep.')
    + p('Clients never pay to join you, check in, do your practices or message you. Session fees are yours to set.')
    + p('Prices in GBP. Cancel anytime.')
    + h2('Spend your time on therapy, not paperwork.')
    + `<p>${a('/therapists', 'Find a therapist')}</p>`;
}

function tryItNow(): string {
  return h1('What is hard right now?')
    + ul(['Panicky', "Can't stop thinking", "Can't sleep", 'Low', 'Angry', 'Lonely', 'Something else'].map(esc))
    + h2('There is more waiting for you')
    + p('A free account opens every exercise, a small step for each day, and Thera to talk to.')
    + `<p>${a('/onboarding', 'Create my free account')}</p>`
    + `<p>${esc('In danger now?')} ${a('/get-help', 'Get help now')}</p>`;
}

function organisations(): string {
  return h1('Wellbeing support your people will actually use.')
    + p('Help for hard moments, any time of day, and a way to a real therapist.')
    + h2('What your people get')
    + pairs([
      ['Help in the moment', 'Short guided steps for stress, panic, conflict or a sleepless night.'],
      ['Something for every day', 'Check-ins, a journal, exercises and plain reads.'],
      ['A real person', 'A way to a licensed therapist, and local crisis lines.'],
    ])
    + h2('What they write stays theirs.')
    + p('You see who has joined and how many use Theralink each week. Never what anyone wrote, or how they feel.')
    + `<p>${a('/security-privacy', 'Security and privacy overview')}</p>`
    + h2('From £99 a month')
    + p('For 10 people. Set up in minutes, invite everyone with one code, cancel any time.')
    + p('Theralink is not an emergency service. Members always see local crisis lines.')
    + foot;
}

function mentalHealthApp(): string {
  return h1('The mental health app for hard days and better ones')
    + p('On your own, with a therapist, or through work.')
    + `<p>${a('/onboarding', 'Start free')}</p>`
    + h2('For you')
    + p('Check-ins, Moments, exercises, reads and Thera. Free.')
    + pairs([
      ['Daily check-ins', 'Answer a few questions in words. It takes under a minute.'],
      ['Moments for hard moments', "Short guided steps for when you feel anxious, low, lonely or can't sleep."],
      ['A toolkit of practical skills', 'Exercises you can use in real life.'],
      ['Library and guided programmes', 'Plain reads and step-by-step courses.'],
      ['Journal and reflections', 'A private place to write.'],
      ['Thera, an AI companion', 'Talk something through, any time. It is AI, not a therapist.'],
      ['Professional support when you want it', 'Find a therapist here, or invite your own.'],
    ])
    + h2('For therapists')
    + p('Support clients between sessions')
    + pairs([
      ['Bring your existing clients', 'Invite clients by email, or share your code or link so they can connect from their own Theralink account.'],
      ['Support between sessions', 'See the check-ins, Moments and homework your clients choose to share, so the week does not start from "How was your week?".'],
      ['Assign homework and see completion', 'Assign any Theralink tool, Moment, assessment or reading, or an outside link. Preview it before sending and see when it is done.'],
      ['Prepare for each session', 'A pre-session brief brings together what a client has logged since you last met.'],
      ['Clinical workflows in one place', 'Session notes, validated assessments such as PHQ-9, GAD-7 and DASS-21, and video sessions.'],
      ['Be found by new clients', 'A public profile in the Theralink directory. You choose the countries you accept clients from, online or in-person work, and whether you offer a sliding scale.'],
    ])
    + `<p>${esc('Your clients pay nothing to join you, check in or message you. Session fees are yours to set. You can start free.')} ${a('/become-therapist#pricing', 'See therapist pricing')}</p>`
    + h2('For organisations')
    + p('Support for your people')
    + p('You see who has joined and how many use Theralink each week. Never what anyone wrote, or how they feel.')
    + `<p>${a('/organisations', 'Theralink for organisations')}</p>`
    + h2('What Theralink is not')
    + p('Not an emergency service, and not a diagnosis')
    + ul([
      'Theralink is not an emergency service. If you are in danger, use Get help, which shows crisis contacts for the country you choose.',
      'Theralink does not diagnose or treat any condition. Assessment scores are indicative and are best read with a qualified professional.',
      'Theralink supports therapy but does not replace it. When you work with a therapist, clinical responsibility stays with them.',
      'Thera is an AI companion. It can get things wrong and is not a clinician.',
      'Your data is encrypted in transit and at rest, protected by access controls, and never used to train AI. You choose what, if anything, to share with a connected therapist.',
    ].map(esc))
    + `<p>${a('/get-help', 'Get help')} ${a('/security-privacy', 'Security and privacy')} ${a('/clinical-evidence', 'Clinical evidence')} ${a('/ai-transparency', 'AI transparency')}</p>`
    + foot;
}

function guide(): string {
  return h1('How Theralink works')
    + p('Free and private. With or without a therapist.')
    + pairs([
      ['Check-in', "Write what's on your mind. About a minute."],
      ["Today's focus", 'Two or three small steps chosen for you'],
      ['Moments', "Short, practical steps for what you're facing"],
      ['Talk to Thera', 'Think it through, any time'],
    ])
    + h2('How do you feel right now?')
    + ul(['Anxious', 'Overwhelmed', 'Low', 'Lonely', 'Overthinking', 'Hard on myself'].map(esc))
    + h2('Everything in the app')
    + ul([
      `${a('/get-help', 'Get help now')} ${esc('Crisis lines for your country')}`,
      `${a('/library', 'Library and courses')} ${esc('Short reads and step-by-step courses')}`,
      `<strong>${esc('Toolkit')}</strong> ${esc('Exercises from CBT, ACT and DBT')}`,
      `${a('/therapists', 'Find a therapist')} ${esc('Verified therapists, only if you want one')}`,
      `<strong>${esc('Progress')}</strong> ${esc("What's changing, and what helps")}`,
    ])
    + `<p>${esc('In danger right now?')} ${a('/get-help', 'Get help now')}</p>`;
}

function trust(): string {
  return h1('Your privacy, in plain words.')
    + p('How we keep the most personal things you share safe.')
    + ul(['Encrypted, in transit and at rest', 'Never used to train AI', 'You choose who sees it', 'Delete it any time'].map(esc))
    + h2('Learn more')
    + ul([
      `${a('/security-privacy', 'Security and privacy')} ${esc('How your data is protected.')}`,
      `${a('/clinical-evidence', 'Clinical evidence')} ${esc('The research behind the tools.')}`,
      `${a('/ai-transparency', 'How AI is used')} ${esc('What it does, and never does.')}`,
      `${a('/dpia', 'Privacy and compliance')} ${esc('GDPR and regional detail.')}`,
    ])
    + h2('Documents')
    + ul([
      a('/privacy-policy', 'Privacy Policy'),
      a('/terms', 'Terms of Use'),
      a('/security-faq', 'Security FAQ'),
      a('/dpa', 'Data Processing Agreement'),
      a('/security/incident-response', 'Incident Response'),
      a('/safeguarding', 'Safeguarding Policy'),
      a('/official-theralink', 'Official Theralink'),
    ])
    + h2('Questions about your data?')
    + p("Email us and we'll get back to you.")
    + `<p>${a('mailto:info@theralinkapp.me', 'info@theralinkapp.me')}</p>`
    + p('This page is maintained by the Theralink team to answer common security and privacy questions about the platform. It describes our own practices and is not an independent certification or audit.');
}

function contact(): string {
  return h1("We're here to help.")
    + h2('Send us an email')
    + p('Questions, feedback or partnerships.')
    + `<p>${a('mailto:info@theralinkapp.me', 'info@theralinkapp.me')}</p>`
    + h2('Quick answers')
    + ul([
      `${a('/mental-health-app', 'Common questions')} ${esc('How Theralink works.')}`,
      `${a('/trust', 'Privacy and security')} ${esc('Trust Centre.')}`,
      `${a('/organisations', 'For organisations')} ${esc('Plans for teams and schools.')}`,
    ])
    + `<p>${esc('In danger now?')} ${a('/get-help', 'Get help now')}</p>`;
}

const BODIES: Record<PublicPageRoute, () => string> = {
  '/': home,
  '/library': library,
  '/therapists': therapists,
  '/become-therapist': becomeTherapist,
  '/try': tryItNow,
  '/organisations': organisations,
  '/mental-health-app': mentalHealthApp,
  '/guide': guide,
  '/trust': trust,
  '/contact': contact,
};

/** The page's own words, as plain HTML. */
export const publicPageBody = (route: PublicPageRoute): string => BODIES[route]();

/**
 * The homepage file also answers every address that has no file of its own
 * (public/_redirects), such as the signed-in screens. Its words are taken out
 * there before anything is drawn, so those screens start exactly as before.
 */
const HOME_ONLY = `<script>(function(){var at=location.pathname;if(at!=='/'&&at!=='/index.html'){var root=document.getElementById('root');if(root)root.textContent='';}})();</script>`;

/**
 * Put a page's words inside #root. `data-tl-splash="true"` keeps the loading
 * mark over them until the app has drawn the real page (src/main.tsx), so
 * visitors never see unstyled text, and lets the stuck-page recovery in
 * index.html still see an app that never started. The "taking longer" hint moves below the
 * words and out of search snippets: it is not what the page says.
 */
export function bakeIntoRoot(html: string, body: string, after = ''): string {
  if (!/<div id="root"([^>]*)><\/div>/.test(html)) throw new Error('publicPages: #root not found in index.html');
  return hintBelowPageWords(html.replace(/<div id="root"([^>]*)><\/div>/, (_all, attrs) => `<div id="root"${attrs}><main data-tl-splash="true">${body}</main></div>${after}`));
}

/** The full HTML file for one public page: its own title, description and words. */
export function renderPublicPageHtml(indexHtml: string, route: PublicPageRoute): string {
  // The homepage keeps the title and description already in index.html.
  const html = route === '/' ? indexHtml : renderRouteHtml(indexHtml, route, PUBLIC_SHARE_META[route]);
  return bakeIntoRoot(html, publicPageBody(route), route === '/' ? HOME_ONLY : '');
}
