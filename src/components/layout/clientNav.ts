import { Home, BarChart2, Library, History, MessageCircle, Heart, NotebookPen, Compass, Settings, Users, CheckCircle2, User } from 'lucide-react';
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

/** Less-used areas: the computer sidebar's lower group and the menu drawer. */
export const SECONDARY_NAV: ClientNavItem[] = [
  { to: '/history', icon: History, labelKey: 'nav.history', fallback: 'History', tourId: 'nav-history' },
  { to: '/thera', icon: MessageCircle, labelKey: 'nav.thera', fallback: 'Thera', tourId: 'nav-thera' },
  { to: '/journal/new', icon: NotebookPen, labelKey: 'nav.journal', fallback: 'Journal', tourId: 'nav-journal' },
  { to: '/circles', icon: Users, labelKey: 'nav.circles', fallback: 'Circles' },
  { to: '/find-support', icon: Heart, labelKey: 'nav.findTherapist', fallback: 'Find a therapist', tourId: 'nav-find-support' },
  { to: '/profile/focus-areas', icon: Compass, labelKey: 'nav.focusAreas', fallback: 'Focus areas' },
  { to: '/profile', icon: User, labelKey: 'nav.profile', fallback: 'Profile', tourId: 'nav-profile' },
  { to: '/settings', icon: Settings, labelKey: 'nav.settings', fallback: 'Settings', tourId: 'nav-settings' },
];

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
