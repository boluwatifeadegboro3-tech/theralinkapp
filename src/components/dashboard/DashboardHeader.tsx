import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { LanguageSelector } from '@/components/LanguageSelector';
import { MessageNotificationBell } from '@/components/notifications';
import { DashboardNav } from './DashboardNav';

interface DashboardHeaderProps {
  userRole: string | null;
  hasOrganization: boolean;
  onSignOut: () => void;
}

export function DashboardHeader({ userRole, hasOrganization, onSignOut }: DashboardHeaderProps) {
  return (
    <header 
      className="border-b border-border bg-card/50 backdrop-blur-sm z-40"
      role="banner"
    >
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link 
          to="/dashboard" 
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
          aria-label="Theralink home"
        >
          <TheralinkLogo size="lg" />
          <span className="text-lg md:text-xl font-bold text-foreground" aria-hidden="true">THERALINK</span>
        </Link>
        
        <DashboardNav userRole={userRole} hasOrganization={hasOrganization} />
        
        <div className="flex items-center gap-2" role="group" aria-label="User actions">
          <div className="hidden md:block">
            <LanguageSelector />
          </div>
          <MessageNotificationBell />
        </div>
      </div>
    </header>
  );
}
