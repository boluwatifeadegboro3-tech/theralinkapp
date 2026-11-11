import { NavLink } from 'react-router-dom';
import { Home, BookOpen, BarChart2, AlertTriangle, User, Heart, Compass, NotebookPen, Settings } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const primary = [
  { to: '/dashboard', icon: Home, key: 'nav.home', fallback: 'Home', tourId: 'nav-home' },
  { to: '/history', icon: BookOpen, key: 'nav.history', tourId: 'nav-history' },
  { to: '/progress', icon: BarChart2, key: 'nav.progress', fallback: 'Progress', tourId: 'nav-progress' },
  { to: '/profile', icon: User, key: 'nav.profile', fallback: 'Profile', tourId: 'nav-profile' },
];

const quickAccess = [
  { to: '/toolkit', icon: TheralinkMark, label: 'Therapeutic tools', tourId: 'toolkit' },
  { to: '/library', icon: BookOpen, label: 'Programmes & resources' },
  { to: '/find-support', icon: Heart, label: 'Professional support', tourId: 'nav-find-support' },
  { to: '/thera', icon: TheralinkMark, label: 'Thera AI', tourId: 'nav-thera' },
  { to: '/profile/focus-areas', icon: Compass, label: 'Focus areas' },
  { to: '/journal/new', icon: NotebookPen, label: 'Journal', tourId: 'nav-journal' },
  { to: '/settings', icon: Settings, label: 'Settings', tourId: 'nav-settings' },
];

/**
 * Persistent left-rail navigation for authenticated client pages on desktop (lg+).
 * Hidden below lg — the existing MobileBottomNav covers smaller viewports.
 */
export function ClientSidebar() {
  const { t } = useTranslation('common');
  const { userRole } = useAuth();

  return (
    <aside
      className="hidden lg:flex w-[220px] shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar text-sidebar-foreground px-4 py-6 sticky top-0 self-start h-[100dvh] overflow-y-auto"
      aria-label={t('aria.mainNavigation')}
    >
      <NavLink
        to="/dashboard"
        className="px-2 font-display text-2xl tracking-tight text-sidebar-primary"
      >
        Theralink
      </NavLink>

      <nav className="flex flex-col gap-0.5">
        {primary.map(({ to, icon: Icon, key, fallback, tourId }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            data-tour={tourId}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
            <span>{t(key, fallback)}</span>
          </NavLink>
        ))}
      </nav>

      <div>
        <p className="px-3 mb-1.5 text-[10px] uppercase tracking-wider text-sidebar-foreground/60">
          Quick access
        </p>
        <nav className="flex flex-col gap-0.5">
          {quickAccess.map(({ to, icon: Icon, label, tourId }) => (
            <NavLink
              key={to}
              to={to}
              data-tour={tourId}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <NavLink
        to="/get-help"
        data-tour="nav-get-help"
        className="mt-auto flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-primary bg-sidebar-accent/70 hover:bg-sidebar-accent transition-colors"
      >
        <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={1.6} />
        <span>Not okay right now?</span>
      </NavLink>

      {(userRole === 'therapist' || userRole === 'admin') && (
        <NavLink
          to="/therapist"
          className="px-3 py-2 rounded-lg text-xs text-sidebar-foreground/80 hover:text-sidebar-accent-foreground border border-sidebar-border text-center"
        >
          Therapist console →
        </NavLink>
      )}
    </aside>
  );
}
