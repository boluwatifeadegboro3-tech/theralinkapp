import { Home, BarChart2, History, Library, MessageCircle, NotebookPen, Settings, CheckCircle2, User, Route, Wrench, HeartHandshake, UserSearch, Target, Lock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ClientNavItem = {
  to: string;
  icon: LucideIcon;
  labelKey: string;
  fallback: string;
  tourId?: string;
  end?: boolean;
};

/**
 * Most-used areas. The phone bottom bar shows the first three (Home, Check in,
 * Talk) plus Menu: the daily loop and somewhere to let it out, one tap away.
 */
export const PRIMARY_NAV: ClientNavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home', fallback: 'Home', tourId: 'nav-home', end: true },
  { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.checkIn', fallback: 'Check-in' },
  { to: '/thera', icon: MessageCircle, labelKey: 'nav.talk', fallback: 'Talk', tourId: 'nav-thera' },
  { to: '/progress', icon: BarChart2, labelKey: 'nav.progress', fallback: 'Progress', tourId: 'nav-progress' },
  { to: '/library', icon: Library, labelKey: 'nav.library', fallback: 'Library' },
];

export type ClientNavGroup = { id: string; labelKey: string; fallback: string; items: ClientNavItem[] };

/**
 * Everything that isn't on the home screen, grouped for the menu drawer and
 * computer sidebar. Each place appears once. Peer Circles are left out until
 * there are live sessions to join; the page still exists at /circles.
 */
export const MENU_GROUPS: ClientNavGroup[] = [
  { id: 'now', labelKey: 'nav.group.rightNow', fallback: 'For right now', items: [
    { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.checkIn', fallback: 'Check-in' },
    { to: '/thera', icon: MessageCircle, labelKey: 'nav.talkToThera', fallback: 'Talk it through', tourId: 'nav-thera-menu' },
    { to: '/journal/new', icon: NotebookPen, labelKey: 'nav.writeItOut', fallback: 'Write it out', tourId: 'nav-journal' },
    { to: '/toolkit', icon: Wrench, labelKey: 'nav.exercises', fallback: 'Toolkit', tourId: 'toolkit' },
  ] },
  { id: 'progress', labelKey: 'nav.group.progress', fallback: 'Your progress', items: [
    { to: '/progress', icon: BarChart2, labelKey: 'nav.progress', fallback: 'Progress', tourId: 'nav-progress' },
    { to: '/history', icon: History, labelKey: 'nav.history', fallback: 'History' },
    { to: '/tracks', icon: Route, labelKey: 'nav.myProgramme', fallback: 'My programme' },
  ] },
  { id: 'learn', labelKey: 'nav.group.learnOnly', fallback: 'Learn', items: [
    { to: '/library', icon: Library, labelKey: 'nav.library', fallback: 'Library' },
  ] },
  { id: 'support', labelKey: 'nav.group.support', fallback: 'Professional support', items: [
    { to: '/my-therapist', icon: HeartHandshake, labelKey: 'nav.myTherapist', fallback: 'My therapist' },
    { to: '/find-support', icon: UserSearch, labelKey: 'nav.findTherapist', fallback: 'Find a therapist', tourId: 'nav-find-support' },
  ] },
  { id: 'personalise', labelKey: 'nav.group.personalise', fallback: 'Personalise', items: [
    { to: '/profile/focus-areas', icon: Target, labelKey: 'nav.focusAreas', fallback: 'Focus areas' },
    { to: '/settings/privacy', icon: Lock, labelKey: 'nav.privacy', fallback: 'Privacy' },
    { to: '/profile', icon: User, labelKey: 'nav.profile', fallback: 'Profile', tourId: 'nav-profile' },
    { to: '/settings', icon: Settings, labelKey: 'nav.settings', fallback: 'Settings', tourId: 'nav-settings' },
  ] },
];

/** Less-used areas for the computer sidebar's lower group (skips anything already in PRIMARY_NAV). */
export const SECONDARY_NAV: ClientNavItem[] = MENU_GROUPS.flatMap((g) => g.items).filter(
  (i) => !PRIMARY_NAV.some((p) => p.to === i.to) && i.to !== '/check-in',
);

/** Whether a client rail/sidebar is on the page, so the phone bottom bar can step aside on tablets. */
type Listener = (n: number) => void;
let railCount = 0;
const listeners = new Set<Listener>();
export function registerClientRail(): () => void {
  railCount += 1;
  listeners.forEach((l) => l(railCount));
  return () => {
    railCount -= 1;
    listeners.forEach((l) => l(railCount));
  };
}
export function subscribeClientRail(l: Listener): () => void {
  listeners.add(l);
  l(railCount);
  return () => { listeners.delete(l); };
}
