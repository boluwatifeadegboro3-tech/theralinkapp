import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { TherapistSidebar, type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';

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
  return (
    <SidebarProvider defaultOpen>
      <div className="min-h-screen flex w-full bg-background">
        {/* Sidebar is rendered but visually hidden below lg via its own responsive class */}
        <div className="hidden lg:block">
          <TherapistSidebar activeView={activeView} onViewChange={onViewChange} />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card shrink-0">
            <div className="flex items-center gap-2">
              <div className="hidden lg:block">
                <SidebarTrigger className="-ml-1" />
              </div>
              <span className="text-sm font-semibold text-foreground capitalize">{activeView}</span>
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
          <main className="flex-1 overflow-y-auto pb-24 lg:pb-6">
            {children}
          </main>
        </div>

        <TherapistBottomNav activeView={activeView} onViewChange={onViewChange} />
      </div>
    </SidebarProvider>
  );
}
