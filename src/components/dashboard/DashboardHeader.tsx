import { Link, useNavigate } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, Menu, Settings, LogOut, UserPlus, Shield, Stethoscope, User as UserIcon } from 'lucide-react';
import { NotificationBell } from '@/components/notifications';
import { fade } from '@/lib/motion';
import { Button } from '@/components/ui/button';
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
      className="border-b border-card-border bg-background fixed inset-x-0 top-0 z-40 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] lg:hidden"
      role="banner"
    >
      <div className="w-full h-full max-w-screen-2xl mx-auto px-5 flex items-center justify-between">

        <Link
          to="/dashboard"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md lg:hidden"
          aria-label={t('aria.theralinkHome')}
        >
          <span className="leading-tight">
            <span className="block font-display text-[22px] tracking-tight text-foreground">Theralink</span>
            <span className="block whitespace-nowrap text-[8.5px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{t('dashboardHeader.brandLine', 'A calmer you. A brighter tomorrow.')}</span>
          </span>
        </Link>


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
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('dashboardHeader.openMenuAriaLabel')}
                className="h-9 w-9 rounded-full bg-muted border border-card-border text-primary hover:bg-muted hover:text-primary"
              >
                <Menu className="h-4 w-4" />
              </Button>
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

/**
 * Desktop (lg+) top bar shown inside the main column next to the sidebar:
 * search that hands words to the Toolkit finder, notifications, profile.
 */
export function DesktopTopBar({ nickname, userRole }: { nickname?: string | null; userRole: string | null }) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  // Search hands the words straight to the Toolkit finder, which matches
  // them against real exercises and skills.
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      try {
        sessionStorage.setItem('theralink:toolkit-finder', JSON.stringify({ need: q, submitted: q, opened: [] }));
      } catch { /* storage unavailable: the Toolkit still opens */ }
    }
    navigate('/toolkit');
  };
  const initial = (nickname?.trim()?.[0] || 'T').toUpperCase();

  return (
    <div className="hidden lg:flex items-center gap-4 pt-6 pb-2">
      <form onSubmit={onSearch} role="search" className="flex flex-1 max-w-xl">
          <label className="relative w-full">
            <span className="sr-only">{t('dashboardHeader.searchLabel', 'Search tools and resources')}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('dashboardHeader.searchPlaceholder', 'Search resources, tools, or anything...')}
              className="h-11 w-full rounded-full border border-card-border bg-card pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        </form>
      <div className="ml-auto flex items-center gap-2">
        {userRole === 'therapist' && (
          <Link
            to="/therapist"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-card-border bg-card text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            {t('nav.console')}
          </Link>
        )}
        {userRole === 'admin' && (
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-card-border bg-card text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Shield className="h-3.5 w-3.5" />
            {t('nav.admin')}
          </Link>
        )}
        <NotificationBell />
        <Link
          to="/profile"
          aria-label={t('nav.profile')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-sm font-semibold text-forest-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {initial}
        </Link>
      </div>
    </div>
  );
}
