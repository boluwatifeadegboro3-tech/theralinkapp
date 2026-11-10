import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Menu, Settings, LogOut, UserPlus, Shield, Stethoscope, User as UserIcon } from 'lucide-react';
import { NotificationBell } from '@/components/notifications';
import { fade } from '@/lib/motion';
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
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : fade.initial}
      animate={fade.animate}
      transition={fade.transition}
      className="border-b border-card-border bg-background fixed inset-x-0 top-0 z-40 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] lg:sticky lg:h-16 lg:pt-0"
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
            {t('dashboardHeader.notOkayRightNow')}
          </Link>
          <NotificationBell />

          {userRole === 'therapist' && (
            <Link
              to="/therapist"
              aria-label={t('dashboardHeader.therapistConsoleAriaLabel')}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('nav.console')}</span>
            </Link>
          )}

          {userRole === 'admin' && (
            <Link
              to="/admin"
              aria-label={t('dashboardHeader.adminConsoleAriaLabel')}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('nav.admin')}</span>
            </Link>
          )}

          {/* modal=false: Radix's default modal behavior scroll-locks the
              body while open, which can leave the page's scroll position
              visually stuck if the lock/unlock cycle races a route's own
              scroll restoration (see useScrollRestoration). This menu has
              no reason to trap scroll. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                aria-label={t('dashboardHeader.openMenuAriaLabel')}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-muted border border-card-border text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Menu className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {userRole !== 'therapist' && (
                <DropdownMenuItem asChild>
                  <Link to="/become-therapist" className="cursor-pointer">
                    <UserPlus className="mr-2 h-4 w-4" />
                    {t('nav.applyTherapist')}
                  </Link>
                </DropdownMenuItem>
              )}

              {/* Therapist/Admin consoles already have their own pill button
                  in the header above, so this section only adds entries
                  that pill doesn't already cover — never a second link to
                  the same console. */}
              {(userRole === 'admin' || userRole === 'moderator') && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                    {t('nav.console')}
                  </DropdownMenuLabel>
                  {userRole === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link to="/therapist" className="cursor-pointer">
                        <Stethoscope className="mr-2 h-4 w-4" />
                        {t('nav.therapistPortal')}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {(userRole === 'moderator' || userRole === 'admin') && (
                    <DropdownMenuItem asChild>
                      <Link to="/moderator" className="cursor-pointer">
                        <Shield className="mr-2 h-4 w-4" />
                        {t('nav.moderation')}
                      </Link>
                    </DropdownMenuItem>
                  )}
                </>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  {t('nav.profile')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  {t('dashboardHeader.settings')}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                {t('dashboardHeader.signOut')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
}
