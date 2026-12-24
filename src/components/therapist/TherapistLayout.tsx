import { ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { therapistFullName } from '@/lib/therapistName';
import { LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SidebarProvider } from '@/components/ui/sidebar';
import { TherapistSidebar, type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';
import { useSay } from '@/i18n/plain';

const OWN_HEADER_VIEWS: TherapistView[] = ['dashboard', 'messages', 'requests', 'sessions', 'notifications', 'clients', 'tasks', 'saved', 'insights', 'analytics', 'settings', 'workspace', 'profile', 'admin'];

interface TherapistLayoutProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
  children: ReactNode;
}

/**
 * Therapist workspace layout.
 *
 *   • ≥ lg (PC / large tablet landscape): fixed left `TherapistSidebar`
 *     with a collapse trigger. Bottom nav is hidden.
 *   • < lg (phone / small tablet): sidebar hidden, `TherapistBottomNav`
 *     handles navigation (unchanged behaviour).
 */
export function TherapistLayout({ activeView, onViewChange, children }: TherapistLayoutProps) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const mainRef = useRef<HTMLElement | null>(null);
  const { profile } = useAuth();
  const fullName = therapistFullName(profile as any, '');
  const hour = new Date().getHours();
  const greeting = hour < 12
    ? t('therapistLayout.goodMorning', 'Good morning')
    : hour < 18 ? t('therapistLayout.goodAfternoon', 'Good afternoon') : t('therapistLayout.goodEvening', 'Good evening');

  // Switching views (Clients -> Messages, etc.) previously kept whatever
  // scroll position the old view was left at, landing a therapist
  // mid-scroll in an unrelated panel - reset to the top on every switch.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeView]);

  return (
    <SidebarProvider defaultOpen>
      <div className="theme-clinical min-h-screen flex w-full bg-background">
        {/* Sidebar is rendered but visually hidden below lg via its own responsive class */}
        <div className="hidden lg:block sticky top-0 h-screen shrink-0">
          <TherapistSidebar activeView={activeView} onViewChange={onViewChange} />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {/* Views with their own photo header skip the plain title bar. */}
          {!OWN_HEADER_VIEWS.includes(activeView) && <header className="flex items-end justify-between gap-4 px-5 pt-6 pb-3 sm:px-8 lg:pt-8 shrink-0">
            <div className="min-w-0">
              <h1 className="font-display text-[30px] leading-tight tracking-tight text-foreground sm:text-[38px]">
                {activeView === 'dashboard'
                  ? (fullName ? `${greeting}, ${fullName}` : greeting)
                  : activeView === 'admin' ? say('Billing & superbills') : t(`therapistSidebar.items.${activeView}`)}
              </h1>
            </div>
            <Link
              to="/dashboard?as=client"
              onClick={() => { try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {} }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              aria-label={t('therapistLayout.clientDashboardAria')}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t('therapistLayout.clientDashboard')}</span>
            </Link>

          </header>}
          {activeView !== 'dashboard' && activeView !== 'workspace' && <AddToHomeBanner />}
          <main ref={mainRef} className="flex-1 overflow-y-auto pb-24 lg:pb-6">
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
