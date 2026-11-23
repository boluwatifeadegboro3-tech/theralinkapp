import { Home, BarChart2, Library, History, MessageCircle, Heart, NotebookPen, Compass, Settings, Users, CheckCircle2, User, GitBranch, Route } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';

export type ClientNavItem = {
  to: string;
  icon: LucideIcon | typeof TheralinkMark;
  labelKey: string;
  fallback: string;
  tourId?: string;
  end?: boolean;
};

/** Most-used areas: phone bottom bar shows the first three, tablet rail and computer sidebar show all. */
export const PRIMARY_NAV: ClientNavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home', fallback: 'Home', tourId: 'nav-home', end: true },
  { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.checkIn', fallback: 'Check-in' },
  { to: '/toolkit', icon: TheralinkMark, labelKey: 'nav.toolkit', fallback: 'Tools', tourId: 'toolkit' },
  { to: '/progress', icon: BarChart2, labelKey: 'nav.progress', fallback: 'Progress', tourId: 'nav-progress' },
  { to: '/library', icon: Library, labelKey: 'nav.library', fallback: 'Library' },
];

export type ClientNavGroup = { id: string; labelKey: string; fallback: string; items: ClientNavItem[] };

/** Everything that isn't on the home screen, grouped for the menu drawer and computer sidebar. */
export const MENU_GROUPS: ClientNavGroup[] = [
  { id: 'tools', labelKey: 'nav.group.tools', fallback: 'Tools', items: [
    { to: '/toolkit', icon: TheralinkMark, labelKey: 'nav.toolkit', fallback: 'Toolkit' },
    { to: '/journal/new', icon: NotebookPen, labelKey: 'nav.journal', fallback: 'Journal', tourId: 'nav-journal' },
    { to: '/tools?tool=worry-tree', icon: GitBranch, labelKey: 'nav.worryTree', fallback: 'Worry Tree' },
    { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.fullCheckIn', fallback: 'Full check-in' },
  ] },
  { id: 'learn', labelKey: 'nav.group.learn', fallback: 'Programmes & learning', items: [
    { to: '/tracks', icon: Route, labelKey: 'nav.guidedTracks', fallback: 'Guided tracks' },
    { to: '/library', icon: Library, labelKey: 'nav.library', fallback: 'Library' },
  ] },
  { id: 'community', labelKey: 'nav.group.community', fallback: 'Community & support', items: [
    { to: '/circles', icon: Users, labelKey: 'nav.circles', fallback: 'Circles' },
    { to: '/thera', icon: MessageCircle, labelKey: 'nav.thera', fallback: 'Thera', tourId: 'nav-thera' },
    { to: '/find-support', icon: Heart, labelKey: 'nav.findTherapist', fallback: 'Find a therapist', tourId: 'nav-find-support' },
  ] },
  { id: 'activity', labelKey: 'nav.group.activity', fallback: 'My activity', items: [
    { to: '/history', icon: History, labelKey: 'nav.history', fallback: 'History', tourId: 'nav-history' },
    { to: '/progress', icon: BarChart2, labelKey: 'nav.progress', fallback: 'Progress', tourId: 'nav-progress' },
  ] },
  { id: 'personalise', labelKey: 'nav.group.personalise', fallback: 'Personalise', items: [
    { to: '/profile/focus-areas', icon: Compass, labelKey: 'nav.focusAreas', fallback: 'Focus areas' },
    { to: '/profile', icon: User, labelKey: 'nav.profile', fallback: 'Profile', tourId: 'nav-profile' },
    { to: '/settings', icon: Settings, labelKey: 'nav.settings', fallback: 'Settings', tourId: 'nav-settings' },
  ] },
];

/** Less-used areas for the computer sidebar's lower group (skips anything already in PRIMARY_NAV). */
export const SECONDARY_NAV: ClientNavItem[] = MENU_GROUPS.flatMap((g) => g.items).filter(
  (i) => !PRIMARY_NAV.some((p) => p.to === i.to) && i.to !== '/check-in' && i.to !== '/toolkit',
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
