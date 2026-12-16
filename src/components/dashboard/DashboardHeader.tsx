import { Link, useNavigate } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, Shield, Stethoscope, X } from 'lucide-react';
import { NotificationBell } from '@/components/notifications';
import { fade } from '@/lib/motion';

interface DashboardHeaderProps {
  userRole: string | null;
  hasOrganization: boolean;
  onSignOut: () => void;
  nickname?: string | null;
}

export function DashboardHeader({
  userRole,
}: DashboardHeaderProps) {
  const { t } = useTranslation('common');
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : fade.initial}
      animate={fade.animate}
      transition={fade.transition}
      className="border-b border-card-border bg-background fixed inset-x-0 top-0 z-40 h-[calc(4rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] md:hidden"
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
          </span>
        </Link>


        <div className="flex items-center gap-2" role="group" aria-label={t('aria.userActions')}>
          <Link
            to="/search"
            aria-label={t('dashboardHeader.searchOpen', 'Search')}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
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

        </div>
      </div>
    </motion.header>
  );
}

/**
 * Desktop (lg+) top bar shown inside the main column next to the sidebar:
 * smart search, notifications, profile.
 */
export function DesktopTopBar({ nickname, userRole }: { nickname?: string | null; userRole: string | null }) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  // Search opens smart search, which matches the words by meaning to
  // Moments, Library reads and exercises.
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };
  const initial = (nickname?.trim()?.[0] || 'T').toUpperCase();

  return (
    <div className="hidden md:flex items-center gap-4 pt-6 pb-2">
      <form onSubmit={onSearch} role="search" className="flex min-w-0 flex-1 max-w-2xl items-center">
          <label className="relative w-full">
            <span className="sr-only">{t('dashboardHeader.searchLabel', 'Search tools and resources')}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); } }}
              placeholder={t('dashboardHeader.searchPlaceholder', 'Search resources, tools, or anything...')}
              className={`h-11 w-full rounded-full border border-card-border bg-card pl-11 text-sm [&::-webkit-search-cancel-button]:hidden text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${query.trim() ? 'pr-[8.5rem]' : 'pr-4'}`}
            />
            {query.trim() && (
              <span className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('dashboardHeader.searchClear', 'Clear')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button type="submit" className="h-8 whitespace-nowrap rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {t('dashboardHeader.searchSubmit', 'Search')}
                </button>
              </span>
            )}
          </label>
        </form>
      <div className="ml-auto flex shrink-0 items-center gap-2">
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
