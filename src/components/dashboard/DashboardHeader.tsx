import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, Settings, LogOut, UserPlus, Shield, Stethoscope, User as UserIcon } from 'lucide-react';
import { NotificationBell } from '@/components/notifications';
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

export function DashboardHeader({
  userRole,
  onSignOut,
}: DashboardHeaderProps) {
  const { t } = useTranslation('common');
  const hasConsoleAccess =
    userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin';

  return (
    <header
      className="border-b border-card-border bg-background sticky top-0 z-40 h-16 transform-gpu will-change-transform"
      role="banner"
    >
      <div className="w-full h-full max-w-screen-2xl mx-auto px-5 flex items-center justify-between">

        <Link
          to="/dashboard"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md lg:hidden"
          aria-label={t('aria.theralinkHome')}
        >
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </Link>
        <span className="hidden lg:block" aria-hidden="true" />

        <div className="flex items-center gap-2" role="group" aria-label={t('aria.userActions')}>
          <Link
            to="/get-help"
            className="hidden sm:inline text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline transition-colors"
          >
            Not okay right now?
          </Link>
          <NotificationBell />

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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Open menu"
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                style={{
                  background: '#f0ede8',
                  border: '1px solid #e8e4de',
                  color: '#4a7c6a',
                }}
              >
                <Menu className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem asChild>
                <Link to="/become-therapist" className="cursor-pointer">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Apply as a therapist
                </Link>
              </DropdownMenuItem>

              {hasConsoleAccess && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                    Console
                  </DropdownMenuLabel>
                  {(userRole === 'therapist' || userRole === 'admin') && (
                    <DropdownMenuItem asChild>
                      <Link to="/therapist" className="cursor-pointer">
                        <Stethoscope className="mr-2 h-4 w-4" />
                        Therapist portal
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {(userRole === 'moderator' || userRole === 'admin') && (
                    <DropdownMenuItem asChild>
                      <Link to="/moderator" className="cursor-pointer">
                        <Shield className="mr-2 h-4 w-4" />
                        Moderation
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {userRole === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="cursor-pointer">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin
                      </Link>
                    </DropdownMenuItem>
                  )}
                </>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
