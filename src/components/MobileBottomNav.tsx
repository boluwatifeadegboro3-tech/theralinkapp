import { useState, useEffect, forwardRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, CheckCircle2, TrendingUp, AlertTriangle, User, Stethoscope, Shield, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/lib/auth';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  to: string;
  icon: LucideIcon;
  labelKey: string;
}

interface NavItem {
  to: string;
  icon: LucideIcon;
  labelKey: string;
  navId?: string;
}

const baseNavItems: NavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home' },
  { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.checkIn' },
  { to: '/growth', icon: TrendingUp, labelKey: 'nav.growth', navId: 'nav-skills' },
  { to: '/get-help', icon: AlertTriangle, labelKey: 'nav.getHelp' },
  { to: '/profile', icon: User, labelKey: 'nav.profile' },
];

export const MobileBottomNav = forwardRef<HTMLElement>(function MobileBottomNav(_, ref) {
  const isMobile = useIsMobile();
  const { userRole, profile, loading } = useAuth();
  const { t } = useTranslation('common');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      
      // Always show at bottom of page
      if (currentScrollY >= maxScroll - 10) {
        setIsVisible(true);
      } 
      // Hide when scrolling down, show when scrolling up
      else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Wait for auth to fully load before determining nav items
  if (!isMobile || loading) return null;

  // Get role-based or organization-based portal item
  const getPortalItem = (): NavItem | null => {
    // Admins always get Admin access (takes priority)
    if (userRole === 'admin') {
      return { to: '/admin', icon: Shield, labelKey: 'nav.admin' };
    }
    // Organization members get Enterprise access
    if (profile?.organization_id) {
      return { to: '/enterprise', icon: Building2, labelKey: 'nav.org' };
    }
    if (userRole === 'therapist') {
      return { to: '/therapist', icon: Stethoscope, labelKey: 'nav.clients' };
    }
    if (userRole === 'moderator') {
      return { to: '/moderator', icon: Shield, labelKey: 'nav.moderate' };
    }
    return null;
  };

  const portalItem = getPortalItem();
  
  // If user has a professional role or belongs to an org, replace Help (index 3) with their portal
  const navItems = portalItem 
    ? [...baseNavItems.slice(0, 3), portalItem, baseNavItems[4]]
    : baseNavItems;

  return (
    <nav 
      className={`fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
      aria-label="Main navigation"
      role="navigation"
    >
      <div className="flex items-center justify-around py-3" role="menubar">
        {navItems.map(({ to, icon: Icon, labelKey, navId }) => (
          <NavLink
            key={to}
            to={to}
            id={navId}
            aria-label={`Navigate to ${t(labelKey)}`}
            role="menuitem"
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 min-w-[64px] min-h-[48px] px-3 py-2 rounded-lg transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-2 rounded-full transition-colors ${isActive ? 'bg-primary/10' : ''}`} aria-hidden="true">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-medium">{t(labelKey)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
});
