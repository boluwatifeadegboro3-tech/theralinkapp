import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Book, Users, Shield, Stethoscope, Building2, UserPlus, Search, Menu, Compass, Settings } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { LanguageSelector } from '@/components/LanguageSelector';
import { MessageNotificationBell } from '@/components/notifications';
import { DashboardNav } from './DashboardNav';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DashboardHeaderProps {
  userRole: string | null;
  hasOrganization: boolean;
  onSignOut: () => void;
}

export function DashboardHeader({ userRole, hasOrganization, onSignOut }: DashboardHeaderProps) {
  const { t } = useTranslation('common');
  const hasConsoleAccess = userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin';

  return (
    <header 
      className="border-b border-border/30 bg-card/50 backdrop-blur-sm z-40"
      role="banner"
    >
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link 
          to="/dashboard" 
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
          aria-label="Theralink home"
        >
          <TheralinkLogo size="lg" />
          <span className="text-base font-bold text-foreground" aria-hidden="true">THERALINK</span>
        </Link>
        
        <DashboardNav hasOrganization={hasOrganization} />
        
        <div className="flex items-center gap-1 sm:gap-2" role="group" aria-label="User actions">
          {/* Resources Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors focus:outline-none px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-accent">
              <Compass className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">{t('nav.resources')}</span>
              <ChevronDown className="h-3.5 w-3.5 hidden sm:inline" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[200px] bg-popover border border-border shadow-lg">
              <DropdownMenuItem asChild>
                <Link to="/therapists" className="flex items-center gap-2 cursor-pointer">
                  <Search className="h-4 w-4" />
                  {t('nav.findTherapist')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/circles" className="flex items-center gap-2 cursor-pointer">
                  <Users className="h-4 w-4" />
                  {t('nav.circles')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/become-therapist" className="flex items-center gap-2 cursor-pointer">
                  <UserPlus className="h-4 w-4" />
                  {t('nav.applyTherapist')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/tracks" className="flex items-center gap-2 cursor-pointer">
                  <Book className="h-4 w-4" />
                  {t('nav.tracks')}
                </Link>
              </DropdownMenuItem>
              {!hasOrganization && (
                <DropdownMenuItem asChild>
                  <Link to="/enterprise" className="flex items-center gap-2 cursor-pointer">
                    <Building2 className="h-4 w-4" />
                    {t('nav.enterprise')}
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Console Dropdown (role-gated) */}
          {hasConsoleAccess && (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors focus:outline-none px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-accent">
                <Menu className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">{t('nav.console')}</span>
                <ChevronDown className="h-3.5 w-3.5 hidden sm:inline" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[180px] bg-popover border border-border shadow-lg">
                {(userRole === 'therapist' || userRole === 'admin') && (
                  <DropdownMenuItem asChild>
                    <Link to="/therapist" className="flex items-center gap-2 cursor-pointer">
                      <Stethoscope className="h-4 w-4" />
                      {t('nav.therapistPortal')}
                    </Link>
                  </DropdownMenuItem>
                )}
                {(userRole === 'moderator' || userRole === 'admin') && (
                  <DropdownMenuItem asChild>
                    <Link to="/moderator" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="h-4 w-4" />
                      {t('nav.moderation')}
                    </Link>
                  </DropdownMenuItem>
                )}
                {userRole === 'admin' && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex items-center gap-2 cursor-pointer">
                      <Shield className="h-4 w-4" />
                      {t('nav.admin')}
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <LanguageSelector />
          <MessageNotificationBell />
          <Link to="/profile" aria-label="Settings" className="hidden md:flex">
            <button className="flex items-center justify-center h-9 w-9 rounded-md hover:bg-accent text-foreground hover:text-primary transition-colors">
              <Settings className="h-4 w-4" />
            </button>
          </Link>
        </div>

      </div>
    </header>
  );
}