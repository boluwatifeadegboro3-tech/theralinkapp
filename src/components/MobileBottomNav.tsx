import { NavLink } from 'react-router-dom';
import { Home, CheckCircle2, BookOpen, AlertTriangle, User } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/check-in', icon: CheckCircle2, label: 'Check-in' },
  { to: '/tracks', icon: BookOpen, label: 'Tracks' },
  { to: '/get-help', icon: AlertTriangle, label: 'Help' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export function MobileBottomNav() {
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border safe-area-pb">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-full transition-colors ${isActive ? 'bg-primary/10' : ''}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
