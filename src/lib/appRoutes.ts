/**
 * Single source of truth for "does this destination actually exist?".
 *
 * Suggestions, recommendations and focus actions must always land on a real
 * screen, in the state where the thing can be done. Anything that cannot be
 * resolved here is dropped rather than rendered as a dead link.
 *
 * Keep in sync with the route table in src/App.tsx.
 */

const ROUTE_PATTERNS: string[] = [
  '/', '/auth', '/reset-password', '/onboarding', '/role-select',
  '/therapist/onboarding', '/therapist-intake', '/questionnaire',
  '/dashboard', '/check-in', '/check-up', '/tracks', '/circles', '/get-help', '/profile',
  '/settings', '/moderator', '/admin', '/emergency-calm',
  '/moments/spiralling', '/moments/overwhelmed', '/moments/ground',
  '/moments/faraway', '/moments/anger', '/moments/grief',
  '/support-chat', '/thera', '/chat', '/skill-library',
  '/therapist', '/therapist/welcome', '/therapist/demo-client',
  '/therapist/demo-client-experience', '/therapist/client/:clientId', '/session/:sessionId',
  '/therapists', '/therapists/:id', '/become-therapist', '/therapist-signup',
  '/therapist-pending', '/organisations', '/enterprise', '/enterprise/setup',
  '/assessment', '/assessment/:type', '/guide', '/tools', '/privacy-policy',
  '/history', '/journal', '/sprint', '/growth', '/reflections', '/activity',
  '/progress', '/unsubscribe', '/client-sharing-agreement',
  '/email-unsubscribe', '/terms', '/my-therapist', '/your-support', '/intake/:connectionId', '/journal/new', '/contact', '/reset', '/try', '/support/tickets',
  '/join/:token', '/join-therapist', '/invite/:token', '/invitations',
  '/dpa', '/safeguarding', '/therapist-agreement', '/acceptable-use',
  '/founder', '/trust', '/security-privacy', '/clinical-evidence',
  '/security-faq', '/security/incident-response', '/incident-response',
  '/dpia', '/gdpr', '/profile/focus-areas', '/ai-transparency',
  '/memory', '/ritual/evening', '/library', '/library/:guideId', '/plan/:area', '/saved', '/sit', '/find-support',
  '/tools/cold-reset', '/tools/tipp', '/notifications',
  '/settings/notifications', '/settings/privacy', '/reflect', '/reflect/insight/:noticeKey',
  '/connections', '/integrations/:provider/callback',
  '/moments', '/moments/anxious', '/moments/cant-sleep', '/moments/bad-dream', '/moments/waiting-for-news', '/moments/switch-off-work', '/moments/about-to-snap', '/moments/lonely', '/moments/low',
  '/moments/numb', '/moments/overthinking', '/moments/panicky',
  '/moments/racing-heart', '/moments/restless', '/moments/custom', '/moments/ashamed', '/moments/tearful', '/moments/worst-best-likely', '/moments/heartbreak', '/moments/no-reply', '/moments/message-my-ex', '/moments/thinking-about-them', '/moments/jealous', '/moments/homesick', '/moments/exam-nerves', '/moments/after-argument', '/moments/dreading', '/moments/guilty', '/moments/self-doubt', '/moments/sensory-overload', '/moments/capture', '/moments/fear-of-failure', '/moments/saying-no', '/moments/rest-guilt', '/moments/feeling-stuck', '/moments/starting-again', '/moments/not-enough', '/moments/disappointing-people', '/moments/all-or-nothing', '/moments/too-hard-on-yourself', '/moments/overthinking-exhaustion', '/moments/control-everything', '/moments/asking-for-help', '/moments/life-figured-out',
  '/toolkit', '/toolkit/needs', '/toolkit/needs/start', '/search', '/progress/area/:key', '/focus/goal', '/focus/new', '/focus/steps', '/focus/action/:id',
  '/support', '/journal/entry/:id', '/tools/name-it', '/subscription',
  '/official-theralink', '/security/responsible-disclosure', '/mental-health-app', '/mental-health',
  '/.lovable/oauth/consent',
];

/**
 * Destinations that exist but are not where the user should actually land.
 * `/journal` redirects to the journal list; a "write something" suggestion
 * must open the composer instead.
 */
const REWRITES: Record<string, string> = {
  '/journal': '/journal/new',
  '/therapeutic-tools': '/tools',
  '/reflections': '/history?tab=checkins',
  '/journey': '/progress',
  '/growth': '/progress',
  '/activity': '/history',
  '/insights': '/progress',
  '/timeline': '/history',
  '/focus/path': '/dashboard',
  '/privacy': '/privacy-policy',
  '/focus/areas': '/profile/focus-areas',
  '/tools/boundary-builder': '/tools?tool=boundary-builder',
  '/tools/worry-tree': '/tools?tool=worry-tree',
  '/tools/inner-critic': '/tools?tool=belief-examination',
  '/tools/breathing': '/emergency-calm?start=breathing',
};

function pathMatches(pattern: string, path: string): boolean {
  const p = pattern.split('/');
  const t = path.split('/');
  if (p.length !== t.length) return false;
  return p.every((seg, i) => seg.startsWith(':') ? t[i].length > 0 : seg === t[i]);
}

export function isValidAppRoute(route: string): boolean {
  const path = route.split('?')[0].split('#')[0];
  if (!path.startsWith('/')) return false;
  // A REWRITES key is, by construction, a route that exists in App.tsx
  // (usually a <Navigate>-only redirect kept alive for old links/bookmarks)
  // — it just isn't where a fresh suggestion should land. resolveSuggestionRoute()
  // normalizes through REWRITES before this check for that case; this
  // module's own "does this destination exist" contract still needs the raw
  // key to read as valid, or every redirect-only route looks like a 404.
  if (path in REWRITES) return true;
  return ROUTE_PATTERNS.some((pattern) => pathMatches(pattern, path));
}

/**
 * Normalise a suggested destination and confirm it resolves.
 * Returns null when nothing real is behind it — callers must then drop the
 * suggestion rather than show a link that 404s.
 */
export function resolveSuggestionRoute(route: string | null | undefined): string | null {
  if (!route || typeof route !== 'string') return null;
  let candidate = route.trim();
  if (!candidate.startsWith('/')) return null;

  const [beforeHash, hash] = candidate.split('#');
  const [path, query] = beforeHash.split('?');
  const rewritten = REWRITES[path];
  if (rewritten) {
    const [destination, defaults] = rewritten.split('?');
    const params = new URLSearchParams(query);
    new URLSearchParams(defaults).forEach((value, key) => params.set(key, value));
    candidate = `${destination}${params.size ? `?${params}` : ''}${hash ? `#${hash}` : ''}`;
  }

  return isValidAppRoute(candidate) ? candidate : null;
}

/** A real-life instruction gets its own workspace, never a directory or dead Open button. */
export function resolveFocusActionRoute(action: { id: string; route: string | null; category?: string | null }): string {
  const route = resolveSuggestionRoute(action.route);
  if (route && !['/tools', '/toolkit', '/dashboard', '/library'].includes(route)) return route;
  return `/focus/action/${encodeURIComponent(action.id)}`;
}
