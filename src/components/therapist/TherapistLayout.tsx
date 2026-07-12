import { ReactNode } from 'react';
import { Menu, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SidebarProvider, useSidebar } from '@/components/ui/sidebar';
import { TherapistSidebar, type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';
import { useTranslation } from 'react-i18next';

interface TherapistLayoutProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
  children: ReactNode;
}

function SidebarToggle() {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      onClick={toggleSidebar}
      className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      aria-label="Toggle menu"
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}

export function TherapistLayout({ activeView, onViewChange, children }: TherapistLayoutProps) {
  const { t } = useTranslation('therapist');
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <TherapistSidebar activeView={activeView} onViewChange={onViewChange} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card shrink-0">
            <div className="flex items-center">
              <SidebarToggle />
              <span className="ml-3 text-sm font-semibold text-foreground capitalize">{activeView}</span>
            </div>
            <Link
              to="/dashboard?as=client"
              onClick={() => { try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {} }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Open client dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Client dashboard</span>
            </Link>
          </header>
          <main className="flex-1 overflow-y-auto pb-24">
            {children}
          </main>
        </div>
      </div>
      <TherapistBottomNav activeView={activeView} onViewChange={onViewChange} />
    </SidebarProvider>
  );
}

