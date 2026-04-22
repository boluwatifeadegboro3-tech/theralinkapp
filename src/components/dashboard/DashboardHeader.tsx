import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Book,
  Users,
  Shield,
  Stethoscope,
  Building2,
  UserPlus,
  Search,
  Settings,
  LogOut,
} from 'lucide-react';
import { MessageNotificationBell } from '@/components/notifications';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DashboardHeaderProps {
  userRole: string | null;
  hasOrganization: boolean;
  onSignOut: () => void;
  nickname?: string | null;
}

function initialsFor(name?: string | null): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0]![0]!.toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export function DashboardHeader({
  userRole,
  hasOrganization,
  onSignOut,
  nickname,
}: DashboardHeaderProps) {
  const { t } = useTranslation('common');
  const hasConsoleAccess =
    userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin';
  const initials = initialsFor(nickname);

  return (
    <header
      className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40"
      role="banner"
    >
      <div className="container mx-auto px-5 py-3 flex items-center justify-between">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
          aria-label={t('aria.theralinkHome')}
        >
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </Link>

        <div className="flex items-center gap-2" role="group" aria-label={t('aria.userActions')}>
          <MessageNotificationBell />

          {/* Therapist Console pill — therapists only */}
          {userRole === 'therapist' && (
            <Link
              to="/therapist"
              aria-label="Therapist console"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Console</span>
            </Link>
          )}

          {/* Admin pill — admins only */}
          {userRole === 'admin' && (
            <Link
              to="/admin"
              aria-label="Admin console"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {/* Avatar dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Profile and navigation"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold font-sans focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              style={{ background: 'linear-gradient(135deg, #4a7c6a, #c47ec4)' }}
            >
              {initials}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[220px] bg-popover border border-border shadow-lg">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                {t('nav.resources')}
              </DropdownMenuLabel>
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
                <Link to="/skill-library" className="flex items-center gap-2 cursor-pointer">
                  <Book className="h-4 w-4" />
                  {t('nav.skills')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/tracks" className="flex items-center gap-2 cursor-pointer">
                  <Book className="h-4 w-4" />
                  {t('nav.tracks')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/become-therapist" className="flex items-center gap-2 cursor-pointer">
                  <UserPlus className="h-4 w-4" />
                  {t('nav.applyTherapist')}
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

              {hasConsoleAccess && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                    {t('nav.console')}
                  </DropdownMenuLabel>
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
                </>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="flex items-center gap-2 cursor-pointer">
                  <Settings className="h-4 w-4" />
                  {t('aria.settings')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onSignOut} className="flex items-center gap-2 cursor-pointer">
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
