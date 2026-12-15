import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowLeft, LifeBuoy, Menu } from 'lucide-react';
import { useSmartBack } from '@/hooks/useSmartBack';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { registerClientRail } from './clientNav';
import { ClientMenuDrawer } from './ClientMenuDrawer';

/**
 * Client navigation for tablets and computers: one slim top bar in three
 * parts (Menu and Back, the logo, Get support). Signing out lives in the
 * Menu and on the Profile screen, not in this bar.
 * Phones use MobileBottomNav instead.
 */
export function ClientSidebar() {
  const { t } = useTranslation('common');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => registerClientRail(), []);
  const { pathname } = useLocation();
  const { goBack } = useSmartBack('/dashboard');
  const showBack = pathname !== '/dashboard';

  return (
    <header className="hidden md:grid sticky top-0 z-30 grid-cols-[1fr_auto_1fr] items-center gap-6 border-b border-card-border bg-background/95 px-6 py-3 backdrop-blur lg:px-10" aria-label={t('aria.mainNavigation')}>
      {/* Left: getting around. Centre: where you are. Right: help. */}
      <div className="flex items-center gap-3 justify-self-start">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          data-tour="nav-menu"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-card-border bg-card px-4 text-sm font-medium text-foreground tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          {t('nav.menu', 'Menu')}
        </button>
        {showBack && (
          <button type="button" onClick={() => goBack()} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground tactile hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
            {t('nav.back', 'Back')}
          </button>
        )}
      </div>
      <NavLink to="/dashboard" className="flex items-center gap-2 justify-self-center rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <TheralinkMark className="h-7 w-7 text-primary" />
        <span className="font-display text-[20px] tracking-tight text-foreground">Theralink</span>
      </NavLink>
      <NavLink to="/get-help" data-tour="nav-get-help" className="inline-flex min-h-11 items-center gap-2 justify-self-end rounded-full border border-primary/25 px-4 text-sm font-medium text-primary tactile hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <LifeBuoy className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
        {t('nav.getSupportNow', 'Get support now')}
      </NavLink>
      <ClientMenuDrawer open={menuOpen} onOpenChange={setMenuOpen} side="left" />
    </header>
  );
}
