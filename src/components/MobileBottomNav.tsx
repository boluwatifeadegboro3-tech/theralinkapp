import { forwardRef, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { Home, BookOpen, BarChart2, AlertTriangle, User, Stethoscope, Shield, Building2, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { isPreviewingAsClient } from '@/lib/therapistPreview';
import { setBottomNavVisible } from '@/hooks/useBottomNavVisibility';
import { useAppScroll } from '@/hooks/useAppScroll';
import { useStandalone } from '@/hooks/useStandalone';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  to: string;
  icon: LucideIcon;
  labelKey: string;
  navId?: string;
  /** Anchor for the app tour's spotlight (see TourSpotlight). */
  tourId?: string;
}

// Index 3 (Get Help) is swapped out for a role-specific portal link below for
// admin/org/moderator/therapist users — keep that index stable if reordering.
const baseNavItems: NavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home', tourId: 'nav-home' },
  { to: '/history', icon: BookOpen, labelKey: 'nav.history', tourId: 'nav-history' },
  { to: '/progress', icon: BarChart2, labelKey: 'nav.progress', tourId: 'nav-progress' },
  { to: '/get-help', icon: AlertTriangle, labelKey: 'nav.getHelp', tourId: 'nav-get-help' },
  { to: '/support-chat', icon: MessageCircle, labelKey: 'nav.thera', tourId: 'nav-thera-mobile' },
  { to: '/profile', icon: User, labelKey: 'nav.profile', tourId: 'nav-profile' },
];

const THRESHOLD = 32;
const IDLE_MS = 900;
const DIRECTION_DEBOUNCE_MS = 120;
const FADE_MS = 900;
const FADE_EASING = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

export const MobileBottomNav = forwardRef<HTMLElement>(function MobileBottomNav(_, ref) {
  // Show on phones AND tablets in portrait. anything below the lg breakpoint (1024px),
  // since the ClientSidebar only mounts from lg upwards.
  const [isBelowLg, setIsBelowLg] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth < 1024,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(max-width: 1023.98px)');
    const onChange = () => setIsBelowLg(window.innerWidth < 1024);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);
  const isMobile = isBelowLg;
  const { userRole, profile, loading } = useAuth();
  const { t } = useTranslation('common');
  useStandalone(); // keeps html[data-standalone] in sync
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

  // A dual-role (therapist/admin/moderator) user browsing the client-facing
  // pages — whether via the explicit "Client dashboard" preview link or
  // just because that's where Dashboard.tsx lands them after their one
  // console auto-open each session (see its own isPreviewingAsClient
  // check) — must still see the crisis "Get Help" tab like any other
  // client. Swapping it for a role-specific shortcut here hid it from them
  // for the entire time they're using the app as a client.
  const getPortalItem = (): NavItem | null => {
    if (isPreviewingAsClient(userRole)) return null;
    if (userRole === 'admin') return { to: '/admin', icon: Shield, labelKey: 'nav.admin' };
    if (profile?.organization_id) return { to: '/enterprise', icon: Building2, labelKey: 'nav.org' };
    if (userRole === 'therapist') return { to: '/therapist', icon: Stethoscope, labelKey: 'nav.clients' };
    if (userRole === 'moderator') return { to: '/moderator', icon: Shield, labelKey: 'nav.moderate' };
    return null;
  };

  const portalItem = getPortalItem();
  // Only the Get Help slot (index 3) is swapped for the role portal link;
  // Thera AI and Profile after it stay put either way.
  const navItems = portalItem
    ? [...baseNavItems.slice(0, 3), portalItem, ...baseNavItems.slice(4)]
    : baseNavItems;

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
      role="navigation"
    >
      <div className="flex items-stretch justify-around py-2 px-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))] w-full overflow-hidden" role="menubar">
        {navItems.map(({ to, icon: Icon, labelKey, navId, tourId }) => (
          <NavLink
            key={to}
            to={to}
            id={navId}
            data-tour={tourId}
            aria-label={`Navigate to ${t(labelKey)}`}
            role="menuitem"
            className={({ isActive }) =>
              `relative flex-1 min-w-0 flex flex-col items-center gap-1 min-h-[52px] px-0.5 py-1 transition-colors duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl ${
                isActive ? 'text-forest' : 'text-ink-muted hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-300 ${
                    isActive ? 'bg-forest text-forest-foreground' : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" strokeWidth={isActive ? 1.9 : 1.6} />
                </span>
                <span className={`text-[10px] font-sans tracking-wide truncate max-w-full ${isActive ? 'font-semibold' : 'font-medium'}`}>{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );

  // Portal to document.body so `position: fixed` is anchored to the viewport,
  // not to any transformed ancestor (e.g. the framer-motion route wrapper).
  if (typeof document === 'undefined') return null;
  return createPortal(navMarkup, document.body);
});


