/**
 * Parts of the app an admin can pause from Admin → More → Turn features on or off.
 * A paused part stays in the menu, faded with a padlock, and its screens show a
 * short notice instead. Each one is a `feature_flags` row (`flag`) that is on
 * while the part is paused, so a part nobody paused needs no row at all.
 * `startsPaused` turns that round: the part is closed until an admin opens it.
 *
 * Never add help in a crisis, privacy, or anything a therapist and their own
 * client use together: those must stay open whatever is paused.
 */
export type PausableArea = {
  id: 'find-therapist' | 'circles' | 'organisations' | 'programme' | 'library';
  flag: string;
  name: string;
  hint: string;
  /** Screens that show the notice while paused (the whole address must match). */
  routes: string[];
  /** Paused until an admin opens it, even with no row saying so. Its links are hidden while paused. */
  startsPaused?: boolean;
  /** Paused only for people who are signed in, so visitors from search still read. */
  signedInOnly?: boolean;
};

export const PAUSABLE_AREAS: PausableArea[] = [
  {
    id: 'find-therapist',
    flag: 'pause_find_therapist',
    name: 'Find a therapist',
    hint: 'The directory where people look for a new therapist. Clients keep the therapist they already have.',
    routes: ['/find-support', '/therapists'],
  },
  {
    id: 'circles',
    flag: 'pause_circles',
    name: 'Peer circles',
    hint: 'Group sessions led by a moderator.',
    routes: ['/circles'],
    startsPaused: true,
  },
  {
    id: 'organisations',
    flag: 'pause_organisations',
    name: 'Organisation portal',
    hint: 'The portal for employers and organisations. Their members keep using the app.',
    routes: ['/enterprise', '/enterprise/setup'],
  },
  {
    id: 'programme',
    flag: 'pause_programme',
    name: 'My courses',
    hint: 'Courses made of short lessons.',
    routes: ['/tracks'],
  },
  {
    id: 'library',
    flag: 'pause_library',
    name: 'Library',
    hint: 'The list of reads inside the app. A read opened from a search or a link still opens.',
    routes: ['/library'],
    signedInOnly: true,
  },
];

export const PAUSE_FLAG_PREFIX = 'pause_';

const clean = (path: string) => (path.split(/[?#]/)[0].replace(/\/+$/, '') || '/');

/** The pausable part a screen belongs to, if any. */
export function pausableAreaForPath(path: string): PausableArea | undefined {
  const at = clean(path);
  // An individual read stays public, including older ?guide= links.
  if (at === '/library' && new URLSearchParams(path.split('?')[1]?.split('#')[0]).has('guide')) return undefined;
  return PAUSABLE_AREAS.find((area) => area.routes.includes(at));
}

/** The parts paused right now, from the flags that are switched on. */
export function pausedAreaIds(activeFlags: { key: string; enabled: boolean }[] | undefined): Set<PausableArea['id']> {
  const chosen = new Map((activeFlags ?? []).map((f) => [f.key, f.enabled]));
  return new Set(PAUSABLE_AREAS.filter((area) => chosen.get(area.flag) ?? !!area.startsPaused).map((area) => area.id));
}

/** Whether this person gets the notice instead of the screen. Admins always get the screen. */
export function isPausedFor(area: PausableArea, paused: Set<PausableArea['id']>, viewer: { signedIn: boolean; isAdmin: boolean }): boolean {
  if (!paused.has(area.id) || viewer.isAdmin) return false;
  return area.signedInOnly ? viewer.signedIn : true;
}
