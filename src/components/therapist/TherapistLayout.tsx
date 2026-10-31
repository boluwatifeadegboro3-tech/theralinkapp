import { ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { TherapistSidebar, type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';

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
  const { t } = useTranslation('therapist');
  const mainRef = useRef<HTMLElement | null>(null);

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
        <div className="hidden lg:block">
          <TherapistSidebar activeView={activeView} onViewChange={onViewChange} />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center justify-between border-b border-border px-5 bg-card/90 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2">
              <div className="hidden lg:block">
                <SidebarTrigger className="-ml-1" />
              </div>
              <span className="text-sm font-semibold text-foreground">{t(`therapistSidebar.items.${activeView}`)}</span>
            </div>
            <Link
              to="/dashboard?as=client"
              onClick={() => { try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {} }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors"
              aria-label={t('therapistLayout.clientDashboardAria')}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t('therapistLayout.clientDashboard')}</span>
            </Link>

          </header>
          <AddToHomeBanner />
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
