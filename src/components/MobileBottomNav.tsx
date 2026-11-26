import { forwardRef, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { setBottomNavVisible } from '@/hooks/useBottomNavVisibility';
import { useAppScroll } from '@/hooks/useAppScroll';
import { useStandalone } from '@/hooks/useStandalone';
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen';
import { PRIMARY_NAV, subscribeClientRail } from '@/components/layout/clientNav';
import { ClientMenuDrawer } from '@/components/layout/ClientMenuDrawer';

// Phone bar: the three most-used areas plus a Menu drawer for everything else.
const BAR_ITEMS = PRIMARY_NAV.slice(0, 3);

const THRESHOLD = 32;
const IDLE_MS = 900;
const DIRECTION_DEBOUNCE_MS = 120;
const FADE_MS = 900;
const FADE_EASING = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

export const MobileBottomNav = forwardRef<HTMLElement>(function MobileBottomNav(_, ref) {
  // Phones always; tablets only when the page has no client rail (e.g. admin pages).
  const [width, setWidth] = useState<number>(() => (typeof window === 'undefined' ? 0 : window.innerWidth));
  const [railMounted, setRailMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => subscribeClientRail((n) => setRailMounted(n > 0)), []);
  const isMobile = width < 768 || (width < 1024 && !railMounted);
  const { loading } = useAuth();
  const { t } = useTranslation('common');
  useStandalone(); // keeps html[data-standalone] in sync
  // While typing, the bar steps aside so it never covers a field or its buttons.
  const keyboardOpen = useKeyboardOpen();
  const [isVisible, setIsVisible] = useState(true);
  const [isMounted, setIsMounted] = useState(true); // controls visibility:hidden after fade
  const lastScrollTop = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const directionTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => { prefersReducedMotion.current = e.matches; };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    setBottomNavVisible(isVisible);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (isVisible) {
      setIsMounted(true);
    } else if (prefersReducedMotion.current) {
      setIsMounted(false);
    } else {
      hideTimer.current = window.setTimeout(() => setIsMounted(false), FADE_MS);
    }
  }, [isVisible]);

  const scheduleSet = (next: boolean) => {
    if (directionTimer.current) window.clearTimeout(directionTimer.current);
    directionTimer.current = window.setTimeout(() => setIsVisible(next), DIRECTION_DEBOUNCE_MS);
  };

  useAppScroll(({ scrollTop, maxScroll }) => {
    const nearTop = scrollTop <= THRESHOLD;
    const nearBottom = maxScroll > 0 && scrollTop >= maxScroll - THRESHOLD;
    const delta = scrollTop - lastScrollTop.current;

    if (nearTop || nearBottom) {
      scheduleSet(true);
    } else if (delta > THRESHOLD) {
      scheduleSet(false);
    } else if (delta < -THRESHOLD) {
      scheduleSet(true);
    }
    lastScrollTop.current = scrollTop;

    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIsVisible(true), IDLE_MS);
  });

  useEffect(() => {
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      if (directionTimer.current) window.clearTimeout(directionTimer.current);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  if (!isMobile || loading) return null;

  const navMarkup = (
    <nav
      ref={ref}
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-card-border shadow-[0_-8px_24px_-18px_hsl(var(--forest)/0.35)]"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(6px)',
        transition: prefersReducedMotion.current
          ? 'none'
          : `opacity ${FADE_MS}ms ${FADE_EASING}, transform ${FADE_MS}ms ${FADE_EASING}`,
        willChange: 'opacity, transform',
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isMounted ? 'visible' : 'hidden',
      }}
      aria-hidden={!isVisible}
      aria-label={t('aria.mainNavigation')}
    >
      <div className="mx-auto flex w-full max-w-md items-stretch justify-around py-1.5 px-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]">
        {BAR_ITEMS.map(({ to, icon: Icon, labelKey, fallback, tourId, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            data-tour={tourId}
            className={({ isActive }) =>
              `relative flex-1 min-w-0 flex flex-col items-center gap-1 min-h-[56px] px-0.5 py-1 transition-colors duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl ${
                isActive ? 'text-forest' : 'text-ink-muted hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ${isActive ? 'bg-forest text-forest-foreground' : ''}`}>
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" strokeWidth={isActive ? 1.9 : 1.6} />
                </span>
                <span className={`text-[11px] font-sans truncate max-w-full ${isActive ? 'font-semibold' : 'font-medium'}`}>{t(labelKey, fallback)}</span>
              </>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          data-tour="nav-more"
          className="relative flex-1 min-w-0 flex flex-col items-center gap-1 min-h-[56px] px-0.5 py-1 rounded-xl text-ink-muted hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-8 w-14 items-center justify-center rounded-full">
            <Menu className="h-5 w-5 shrink-0" aria-hidden="true" strokeWidth={1.6} />
          </span>
          <span className="text-[11px] font-medium font-sans">{t('nav.menu', 'Menu')}</span>
        </button>
      </div>
    </nav>
  );

  // Portal to document.body so `position: fixed` is anchored to the viewport,
  // not to any transformed ancestor (e.g. the framer-motion route wrapper).
  if (typeof document === 'undefined') return null;
  return (
    <>
      {!keyboardOpen && createPortal(navMarkup, document.body)}
      <ClientMenuDrawer open={menuOpen} onOpenChange={setMenuOpen} side="bottom" hidePrimary={BAR_ITEMS.map((i) => i.to)} />
    </>
  );
});


