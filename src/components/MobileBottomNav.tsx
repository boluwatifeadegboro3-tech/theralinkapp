import { forwardRef, useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, BookOpen, BarChart2, AlertTriangle, User, Stethoscope, Shield, Building2, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { setBottomNavVisible } from '@/hooks/useBottomNavVisibility';
import { useAppScroll } from '@/hooks/useAppScroll';
import { useStandalone } from '@/hooks/useStandalone';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  to: string;
  icon: LucideIcon;
  labelKey: string;
  navId?: string;
}

const baseNavItems: NavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home' },
  { to: '/history', icon: BookOpen, labelKey: 'nav.reflections' },
  { to: '/progress', icon: BarChart2, labelKey: 'nav.progress' },
  { to: '/get-help', icon: AlertTriangle, labelKey: 'nav.getHelp' },
  { to: '/profile', icon: User, labelKey: 'nav.profile' },
];

const THRESHOLD = 32;
const IDLE_MS = 900;
const DIRECTION_DEBOUNCE_MS = 120;
const FADE_MS = 900;
const FADE_EASING = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

export const MobileBottomNav = forwardRef<HTMLElement>(function MobileBottomNav(_, ref) {
  // Show on phones AND tablets in portrait — anything below the lg breakpoint (1024px),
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

  const getPortalItem = (): NavItem | null => {
    if (userRole === 'admin') return { to: '/admin', icon: Shield, labelKey: 'nav.admin' };
    if (profile?.organization_id) return { to: '/enterprise', icon: Building2, labelKey: 'nav.org' };
    if (userRole === 'therapist') return { to: '/therapist', icon: Stethoscope, labelKey: 'nav.clients' };
    if (userRole === 'moderator') return { to: '/moderator', icon: Shield, labelKey: 'nav.moderate' };
    return null;
  };

  const portalItem = getPortalItem();
  const navItems = portalItem
    ? [...baseNavItems.slice(0, 3), portalItem, baseNavItems[4]]
    : baseNavItems;

  return (
    <nav
      ref={ref}
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-xl border-t border-card-border"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(6px)',
        backdropFilter: isVisible ? 'blur(24px)' : 'blur(0px)',
        WebkitBackdropFilter: isVisible ? 'blur(24px)' : 'blur(0px)',
        transition: prefersReducedMotion.current
          ? 'none'
          : `opacity ${FADE_MS}ms ${FADE_EASING}, transform ${FADE_MS}ms ${FADE_EASING}, backdrop-filter ${FADE_MS}ms ${FADE_EASING}, -webkit-backdrop-filter ${FADE_MS}ms ${FADE_EASING}`,
        willChange: 'opacity, transform, backdrop-filter',
        pointerEvents: isVisible ? 'auto' : 'none',
        visibility: isMounted ? 'visible' : 'hidden',
      }}
      aria-hidden={!isVisible}
      aria-label={t('aria.mainNavigation')}
      role="navigation"
    >
      {/* Floating centre + button — opens the daily check in */}
      <CenterCheckInButton />
      <div className="flex items-center justify-around py-2.5" role="menubar">
        {navItems.map(({ to, icon: Icon, labelKey, navId }) => (
          <NavLink
            key={to}
            to={to}
            id={navId}
            aria-label={`Navigate to ${t(labelKey)}`}
            role="menuitem"
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 min-w-[64px] min-h-[48px] px-3 py-1.5 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 rounded-lg ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="h-5 w-5" aria-hidden="true" strokeWidth={isActive ? 2 : 1.6} />
                <span className="text-[10px] font-sans font-medium tracking-wide">{t(labelKey)}</span>
                {isActive && (
                  <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary" aria-hidden="true" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
});

function CenterCheckInButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/check-in')}
      aria-label="Start daily check in"
      className="absolute left-1/2 -translate-x-1/2 -top-6 w-12 h-12 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95"
      style={{ background: 'hsl(152 45% 38%)', color: '#ffffff' }}
    >
      <Plus className="w-5 h-5" />
    </button>
  );
}
