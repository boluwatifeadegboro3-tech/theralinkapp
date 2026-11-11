import { NavLink } from 'react-router-dom';
import { Home, BookOpen, BarChart2, AlertTriangle, Heart, Compass, NotebookPen, Settings, Library, Users, History, Sprout, ChevronRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

type Item = { to: string; icon: typeof Home; label: string; tourId?: string; end?: boolean };

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] transition-[background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
    isActive
      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-[inset_0_0_0_1px_hsl(var(--sidebar-foreground)/0.06)]'
      : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
  );

/**
 * Persistent left-rail navigation for authenticated client pages on desktop (lg+).
 * Hidden below lg — the existing MobileBottomNav covers smaller viewports.
 */
export function ClientSidebar() {
  const { t } = useTranslation('common');
  const { userRole, profile } = useAuth();

  const primary: Item[] = [
    { to: '/dashboard', icon: Home, label: t('nav.today', 'Today'), tourId: 'nav-home', end: true },
    { to: '/toolkit', icon: TheralinkMark, label: t('nav.toolkit', 'Toolkit'), tourId: 'toolkit' },
    { to: '/progress', icon: BarChart2, label: t('nav.progress', 'Progress'), tourId: 'nav-progress' },
    { to: '/thera', icon: Sprout, label: t('nav.thera', 'Thera'), tourId: 'nav-thera' },
    { to: '/library', icon: Library, label: t('nav.library', 'Library') },
    { to: '/circles', icon: Users, label: t('nav.circles', 'Circles') },
    { to: '/history', icon: History, label: t('nav.history', 'History'), tourId: 'nav-history' },
  ];

  const more: Item[] = [
    { to: '/find-support', icon: Heart, label: t('nav.professionalSupport', 'Professional support'), tourId: 'nav-find-support' },
    { to: '/journal/new', icon: NotebookPen, label: t('nav.journal', 'Journal'), tourId: 'nav-journal' },
    { to: '/profile/focus-areas', icon: Compass, label: t('nav.focusAreas', 'Focus areas') },
    { to: '/settings', icon: Settings, label: t('nav.settings', 'Settings'), tourId: 'nav-settings' },
  ];

  const name = profile?.nickname?.trim() || t('nav.profile', 'Profile');
  const initial = (profile?.nickname?.trim()?.[0] || 'T').toUpperCase();

  return (
    <aside
      className="hidden lg:flex w-[232px] shrink-0 flex-col gap-6 bg-sidebar text-sidebar-foreground px-4 pt-6 pb-4 sticky top-0 self-start h-[100dvh] overflow-y-auto"
      aria-label={t('aria.mainNavigation')}
    >
      <NavLink to="/dashboard" className="flex items-center gap-2.5 px-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent">
          <TheralinkMark className="h-5 w-5 text-sidebar-primary" />
        </span>
        <span className="leading-tight">
          <span className="block font-display text-[22px] tracking-tight text-sidebar-primary">Theralink</span>
          <span className="block text-[10.5px] text-sidebar-foreground/60">{t('nav.brandLine', 'A calmer, brighter you')}</span>
        </span>
      </NavLink>

      <nav className="flex flex-col gap-0.5">
        {primary.map(({ to, icon: Icon, label, tourId, end }) => (
          <NavLink key={to} to={to} end={end} data-tour={tourId} className={navItemClass}>
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div>
        <p className="px-3 mb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/50">
          {t('nav.more', 'More')}
        </p>
        <nav className="flex flex-col gap-0.5">
          {more.map(({ to, icon: Icon, label, tourId }) => (
            <NavLink key={to} to={to} data-tour={tourId} className={navItemClass}>
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto space-y-3">
        <div className="relative overflow-hidden rounded-2xl bg-sidebar-accent/60 p-4">
          <Sprout className="absolute -right-2 -bottom-2 h-14 w-14 text-sidebar-foreground/10" aria-hidden="true" />
          <p className="relative font-display text-[15px] leading-snug text-sidebar-primary">
            {t('nav.sidebarNote', "You're doing brighter things here.")}
          </p>
        </div>

        <NavLink
          to="/get-help"
          data-tour="nav-get-help"
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-sidebar-primary border border-sidebar-foreground/15 hover:bg-sidebar-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <AlertTriangle className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
          <span>{t('nav.notOkay', 'Not okay right now?')}</span>
        </NavLink>

        {(userRole === 'therapist' || userRole === 'admin') && (
          <NavLink
            to="/therapist"
            className="block px-3 py-2 rounded-xl text-xs text-sidebar-foreground/75 hover:text-sidebar-accent-foreground border border-sidebar-border text-center"
          >
            {t('nav.therapistConsole', 'Therapist console')} →
          </NavLink>
        )}

        <NavLink
          to="/profile"
          data-tour="nav-profile"
          className={({ isActive }) => cn(
            'flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-sidebar-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
            isActive && 'bg-sidebar-accent',
          )}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar">
            {initial}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm text-sidebar-primary">{name}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-sidebar-foreground/50" aria-hidden="true" />
        </NavLink>
      </div>
    </aside>
  );
}
