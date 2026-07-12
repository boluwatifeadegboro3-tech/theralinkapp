import { createPortal } from 'react-dom';
import { Home, Users, CheckSquare, Inbox, UserCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TherapistView } from './TherapistSidebar';

interface NavItem {
  key: TherapistView;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Home', icon: Home },
  { key: 'clients', label: 'Clients', icon: Users },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'requests', label: 'Requests', icon: Inbox },
  { key: 'profile', label: 'Profile', icon: UserCircle },
];

interface TherapistBottomNavProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

/**
 * Dedicated bottom navigation for the therapist workspace.
 * Mobile / below-lg only — the desktop layout uses TherapistSidebar instead.
 * Portal-mounted to document.body so `fixed` anchors to the viewport
 * regardless of any transformed ancestor (matches MobileBottomNav pattern).
 */
export function TherapistBottomNav({ activeView, onViewChange }: TherapistBottomNavProps) {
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

  if (!isBelowLg || typeof document === 'undefined') return null;

  const nav = (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-card-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Therapist navigation"
      role="navigation"
    >
      <div className="flex items-center justify-around py-2.5" role="menubar">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = activeView === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onViewChange(key)}
              role="menuitem"
              aria-current={isActive ? 'page' : undefined}
              aria-label={`Navigate to ${label}`}
              className={`relative flex flex-col items-center gap-0.5 min-w-[60px] min-h-[48px] px-2 py-1.5 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 rounded-lg ${
                isActive ? 'text-primary' : 'text-ink-muted hover:text-foreground'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" strokeWidth={isActive ? 2 : 1.6} />
              <span className="text-[10px] font-sans font-medium tracking-wide">{label}</span>
              {isActive && (
                <span
                  className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );

  return createPortal(nav, document.body);
}
