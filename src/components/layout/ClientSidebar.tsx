import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowLeft, LifeBuoy, LogOut, Menu } from 'lucide-react';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useAuth } from '@/lib/auth';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { registerClientRail } from './clientNav';
import { ClientMenuDrawer } from './ClientMenuDrawer';

/**
 * Client navigation for tablets and computers: one slim top bar with a
 * Menu button that opens every area in a single general menu.
 * Phones use MobileBottomNav instead.
 */
export function ClientSidebar() {
  const { t } = useTranslation('common');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => registerClientRail(), []);
  const { pathname } = useLocation();
  const { goBack } = useSmartBack('/dashboard');
  const { signOut } = useAuth();
  const showBack = pathname !== '/dashboard';
  const showLogout = pathname === '/settings' || pathname === '/profile';

  return (
    <header className="hidden md:flex sticky top-0 z-30 items-center gap-3 border-b border-card-border bg-background/95 px-6 py-3 backdrop-blur" aria-label={t('aria.mainNavigation')}>
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        data-tour="nav-menu"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-card-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        {t('nav.menu', 'Menu')}
      </button>
      <NavLink to="/dashboard" className="flex items-center gap-2 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <TheralinkMark className="h-7 w-7 text-primary" />
        <span className="font-display text-[20px] tracking-tight text-foreground">Theralink</span>
      </NavLink>
      <div className="ml-auto flex items-center gap-1">
      {showBack && (
        <button type="button" onClick={() => goBack()} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
          {t('nav.back', 'Back')}
        </button>
      )}
      {showLogout && (
        <button type="button" onClick={async () => { await signOut(); window.location.assign('/auth'); }} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
          {t('nav.logout', 'Log out')}
        </button>
      )}
      <NavLink to="/get-help" data-tour="nav-get-help" className=" inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <LifeBuoy className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
        {t('nav.getSupportNow', 'Get support now')}
      </NavLink>
      </div>
      <ClientMenuDrawer open={menuOpen} onOpenChange={setMenuOpen} side="left" />
    </header>
  );
}
