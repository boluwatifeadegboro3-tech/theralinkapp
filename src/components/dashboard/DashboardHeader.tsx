import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogOut, User } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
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
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <TheralinkLogo size="lg" />
          <span className="text-lg md:text-xl font-bold text-foreground">THERALINK</span>
        </Link>
        
        <DashboardNav userRole={userRole} hasOrganization={hasOrganization} />
        
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <LanguageSelector />
          </div>
          <MessageNotificationBell />
          <Link to="/profile">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={onSignOut} className="hidden md:flex">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
