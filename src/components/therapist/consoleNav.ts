import { CalendarDays, Home, Users, MessageCircle, LineChart, UserCircle, CreditCard, Settings, BookMarked, Bell, CheckSquare } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TherapistView } from './TherapistSidebar';

/**
 * The therapist console's places, defined once and shared by the computer
 * sidebar, the tablet rail and the phone bar so every screen size offers the
 * same five places in the same order.
 */
export interface ConsoleNavItem {
  key: TherapistView;
  labelKey: string;
  label: string;
  icon: LucideIcon;
  tourId?: string;
}

export const CONSOLE_MAIN: ConsoleNavItem[] = [
  { key: 'dashboard', labelKey: 'consoleNav.today', label: 'Today', icon: Home, tourId: 'therapist-dashboard' },
  { key: 'clients', labelKey: 'consoleNav.clients', label: 'Clients', icon: Users, tourId: 'therapist-clients' },
  { key: 'sessions', labelKey: 'consoleNav.sessions', label: 'Sessions', icon: CalendarDays, tourId: 'therapist-sessions' },
  { key: 'messages', labelKey: 'consoleNav.messages', label: 'Messages', icon: MessageCircle, tourId: 'therapist-messages' },
  { key: 'insights', labelKey: 'consoleNav.insights', label: 'Insights', icon: LineChart, tourId: 'therapist-insights' },
];

/** Account and practice set-up: quieter links under the main places. */
export const CONSOLE_PRACTICE: ConsoleNavItem[] = [
  { key: 'profile', labelKey: 'consoleNav.profile', label: 'Profile and availability', icon: UserCircle, tourId: 'therapist-profile' },
  { key: 'admin', labelKey: 'consoleNav.billing', label: 'Fees and billing', icon: CreditCard, tourId: 'therapist-billing' },
  { key: 'saved', labelKey: 'consoleNav.saved', label: 'Saved resources', icon: BookMarked, tourId: 'therapist-saved' },
  { key: 'settings', labelKey: 'consoleNav.settings', label: 'Settings', icon: Settings, tourId: 'therapist-settings' },
];

/** Extra places the phone keeps under More (the computer reaches them from Today and the header). */
export const CONSOLE_PHONE_MORE_WORK: ConsoleNavItem[] = [
  { key: 'insights', labelKey: 'consoleNav.insights', label: 'Insights', icon: LineChart },
  { key: 'notifications', labelKey: 'consoleNav.notifications', label: 'Notifications', icon: Bell },
  { key: 'tasks', labelKey: 'consoleNav.practicesSet', label: 'Practices you have set', icon: CheckSquare },
  { key: 'saved', labelKey: 'consoleNav.saved', label: 'Saved resources', icon: BookMarked },
];

/**
 * Which main place a view belongs to, so the right nav item stays lit on
 * screens that live inside it (a client's page sits under Clients).
 */
export function consoleSection(view: TherapistView): TherapistView {
  switch (view) {
    case 'workspace':
    case 'requests':
    case 'tasks':
      return 'clients';
    case 'analytics':
      return 'insights';
    default:
      return view;
  }
}

/** Marks the next client-dashboard visit as the therapist previewing their own app. */
export const markPreviewAsClient = () => {
  try { sessionStorage.setItem('therapist_preview_client', '1'); } catch { /* storage unavailable */ }
};
