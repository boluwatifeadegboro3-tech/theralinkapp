import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Book, Users, Shield, Stethoscope } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DashboardNavProps {
  userRole: string | null;
  hasOrganization: boolean;
}

export function DashboardNav({ userRole, hasOrganization }: DashboardNavProps) {
  const { t } = useTranslation('common');

  const hasConsoleAccess = userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin';

  return (
    <nav className="hidden md:flex items-center gap-6">
      {/* Primary Links - Always visible */}
      <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.circles')}
      </Link>
      <Link to="/skill-library" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.skills')}
      </Link>
      <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.getHelp')}
      </Link>

      {/* Resources Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors focus:outline-none">
          {t('nav.resources')}
          <ChevronDown className="h-3.5 w-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-[180px]">
          <DropdownMenuItem asChild>
            <Link to="/tracks" className="flex items-center gap-2 cursor-pointer">
              <Book className="h-4 w-4" />
              {t('nav.tracks')}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/therapists" className="flex items-center gap-2 cursor-pointer">
              <Users className="h-4 w-4" />
              {t('nav.findTherapist')}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Console Dropdown - Only shown if user has portal access */}
      {hasConsoleAccess && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors focus:outline-none">
            {t('nav.console')}
            <ChevronDown className="h-3.5 w-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-[180px]">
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

      {/* Enterprise - Standalone */}
      <Link to="/enterprise" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.enterprise')}
      </Link>
    </nav>
  );
}
