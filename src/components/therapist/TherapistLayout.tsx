import { ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { therapistFullName } from '@/lib/therapistName';
import { format } from '@/lib/dateFormat';
import { cn } from '@/lib/utils';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useNotifications } from '@/hooks/useNotifications';
import { TherapistSidebar, type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';
import { CONSOLE_MAIN, CONSOLE_PRACTICE } from './consoleNav';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';

interface TherapistLayoutProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
  children: ReactNode;
}

/** Page titles for views that aren't one of the nav places. */
const OTHER_TITLES: Partial<Record<TherapistView, { key: string; label: string }>> = {
  workspace: { key: 'consoleNav.clients', label: 'Clients' },
  requests: { key: 'consoleNav.requests', label: 'Requests' },
  tasks: { key: 'consoleNav.practicesSet', label: 'Practices you have set' },
  notifications: { key: 'consoleNav.notifications', label: 'Notifications' },
  analytics: { key: 'consoleNav.insights', label: 'Insights' },
};

/**
 * Therapist console frame.
 *
 *   • ≥ 1280px (computers): full side column with the five places.
 *   • 768–1279px (iPad portrait and landscape): an icon-and-label rail.
 *   • < 768px (phones): TherapistBottomNav with the same places plus More.
 */
export function TherapistLayout({ activeView, onViewChange, children }: TherapistLayoutProps) {
  const { t } = useTranslation('therapist');
  const mainRef = useRef<HTMLElement | null>(null);
  const { profile } = useAuth();
  const { unreadCount } = useNotifications();
  const fullName = therapistFullName(profile as any, '');
  const firstName = (profile as any)?.nickname
    || fullName.replace(/^(dr|mr|mrs|ms|mx)\.?\s+/i, '').split(/\s+/)[0]
    || '';
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12
    ? t('therapistLayout.goodMorning', 'Good morning')
    : hour < 18 ? t('therapistLayout.goodAfternoon', 'Good afternoon') : t('therapistLayout.goodEvening', 'Good evening');

  const navItem = [...CONSOLE_MAIN, ...CONSOLE_PRACTICE].find((i) => i.key === activeView);
  const other = OTHER_TITLES[activeView];
  const title = activeView === 'dashboard'
    ? (firstName ? `${greeting}, ${firstName}` : greeting)
    : navItem ? t(navItem.labelKey, navItem.label)
    : other ? t(other.key, other.label)
    : t(`therapistSidebar.items.${activeView}`);

  // Reset scroll on every section switch so a view never opens mid-scroll.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeView]);

  return (
    <SidebarProvider defaultOpen>
      <div className="theme-clinical min-h-screen flex w-full bg-background">
        <div className="hidden md:block xl:hidden sticky top-0 h-screen shrink-0">
          <TherapistSidebar activeView={activeView} onViewChange={onViewChange} variant="rail" />
        </div>
        <div className="hidden xl:block sticky top-0 h-screen shrink-0">
          <TherapistSidebar activeView={activeView} onViewChange={onViewChange} />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex items-end justify-between gap-4 px-5 pt-6 pb-2 sm:px-8 lg:px-10 lg:pt-8 shrink-0">
            <div className="min-w-0">
              {activeView === 'dashboard' && (
                <p className="mb-1 text-[15px] text-muted-foreground">{format(now, 'EEEE d MMMM')}</p>
              )}
              <h1 className={cn('font-display leading-tight tracking-tight text-foreground', activeView === 'dashboard' ? 'text-[32px] sm:text-[40px]' : 'text-[30px] sm:text-[36px]')}>
                {title}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => onViewChange('notifications')}
              aria-label={unreadCount > 0
                ? t('consoleNav.notificationsWithCount', { count: unreadCount, defaultValue: 'Notifications, {{count}} new' })
                : t('consoleNav.notifications', 'Notifications')}
              aria-current={activeView === 'notifications' ? 'page' : undefined}
              className="relative mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
            >
              <Bell className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-secondary ring-2 ring-card" aria-hidden="true" />
              )}
            </button>
          </header>
          <AddToHomeBanner />
          <main ref={mainRef} className="flex-1 overflow-y-auto pb-28 md:pb-8">
            <motion.div
              key={activeView}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
              {children}
            </motion.div>
          </main>
        </div>

        <TherapistBottomNav activeView={activeView} onViewChange={onViewChange} />
      </div>
    </SidebarProvider>
  );
}
