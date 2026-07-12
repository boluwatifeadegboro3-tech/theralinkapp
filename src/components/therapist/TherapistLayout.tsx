import { ReactNode } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type TherapistView } from './TherapistSidebar';
import { TherapistBottomNav } from './TherapistBottomNav';

interface TherapistLayoutProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
  children: ReactNode;
}

export function TherapistLayout({ activeView, onViewChange, children }: TherapistLayoutProps) {
  return (
    <div className="min-h-screen flex w-full bg-background">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card shrink-0">
          <span className="text-sm font-semibold text-foreground capitalize">{activeView}</span>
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
      <TherapistBottomNav activeView={activeView} onViewChange={onViewChange} />
    </div>
  );
}


