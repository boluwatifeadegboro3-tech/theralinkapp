import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LifeBuoy, Menu, ChevronRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { PRIMARY_NAV, SECONDARY_NAV, registerClientRail } from './clientNav';
import { ClientMenuDrawer } from './ClientMenuDrawer';

const fullItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] transition-[background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
    isActive
      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-[inset_0_0_0_1px_hsl(var(--sidebar-foreground)/0.06)]'
      : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
  );

const railItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
    isActive
      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
      : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
  );

/**
 * Client navigation for tablets and computers.
 *  - md (tablet): compact 80px icon rail with short labels + Menu drawer.
 *  - lg+ (computer): full 232px sidebar with main and secondary groups.
 * Phones use MobileBottomNav instead.
 */
export function ClientSidebar() {
  const { t } = useTranslation('common');
  const { userRole, profile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => registerClientRail(), []);

  const name = profile?.nickname?.trim() || t('nav.profile', 'Profile');
  const initial = (profile?.nickname?.trim()?.[0] || 'T').toUpperCase();

  return (
    <>
      {/* Tablet rail */}
      <aside
        className="hidden md:flex lg:hidden w-20 shrink-0 flex-col items-center gap-4 bg-sidebar text-sidebar-foreground px-2 pt-5 pb-4 sticky top-0 self-start h-[100dvh] overflow-y-auto"
        aria-label={t('aria.mainNavigation')}
      >
        <NavLink to="/dashboard" aria-label={t('aria.theralinkHome', 'Theralink home')} className="rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
          <TheralinkMark className="h-7 w-7 text-sidebar-primary" />
        </NavLink>
        <nav className="flex w-full flex-col gap-1">
          {PRIMARY_NAV.map(({ to, icon: Icon, labelKey, fallback, end }) => (
            <NavLink key={to} to={to} end={end} className={railItemClass}>
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span className="max-w-full truncate">{t(labelKey, fallback)}</span>
            </NavLink>
          ))}
          <button type="button" onClick={() => setMenuOpen(true)} className={railItemClass({ isActive: false })}>
            <Menu className="h-5 w-5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>{t('nav.menu', 'Menu')}</span>
          </button>
        </nav>
        <NavLink to="/get-help" className="mt-auto flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] leading-tight text-sidebar-primary hover:bg-sidebar-accent">
          <LifeBuoy className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          <span className="text-center">{t('nav.support', 'Support')}</span>
        </NavLink>
        <ClientMenuDrawer open={menuOpen} onOpenChange={setMenuOpen} side="left" hidePrimary={PRIMARY_NAV.map((i) => i.to)} />
      </aside>

      {/* Computer sidebar */}
      <aside
        className="hidden lg:flex w-[232px] shrink-0 flex-col gap-6 bg-sidebar text-sidebar-foreground px-4 pt-6 pb-4 sticky top-0 self-start h-[100dvh] overflow-y-auto"
        aria-label={t('aria.mainNavigation')}
      >
        <NavLink to="/dashboard" className="flex items-center gap-2.5 px-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
          <TheralinkMark className="h-7 w-7 text-sidebar-primary" />
          <span className="block font-display text-[22px] tracking-tight text-sidebar-primary">Theralink</span>
        </NavLink>

        <nav className="flex flex-col gap-0.5">
          {PRIMARY_NAV.map(({ to, icon: Icon, labelKey, fallback, tourId, end }) => (
            <NavLink key={to} to={to} end={end} data-tour={tourId} className={fullItemClass}>
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
              <span>{t(labelKey, fallback)}</span>
            </NavLink>
          ))}
        </nav>

        <div>
          <p className="px-3 mb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/50">
            {t('nav.more', 'More')}
          </p>
          <nav className="flex flex-col gap-0.5">
            {SECONDARY_NAV.filter((i) => i.to !== '/profile').map(({ to, icon: Icon, labelKey, fallback, tourId }) => (
              <NavLink key={to} to={to} data-tour={tourId} className={fullItemClass}>
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
                <span>{t(labelKey, fallback)}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto space-y-3">
          <NavLink
            to="/get-help"
            data-tour="nav-get-help"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] text-sidebar-primary border border-sidebar-foreground/15 hover:bg-sidebar-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <LifeBuoy className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
            <span>{t('nav.getSupportNow', 'Get support now')}</span>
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
    </>
  );
}
