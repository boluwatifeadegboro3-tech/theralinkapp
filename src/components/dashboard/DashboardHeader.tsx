import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, Stethoscope } from 'lucide-react';
import { MessageNotificationBell } from '@/components/notifications';

interface DashboardHeaderProps {
  userRole: string | null;
  hasOrganization: boolean;
  onSignOut: () => void;
  nickname?: string | null;
}

function initialsFor(name?: string | null): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0]![0]!.toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export function DashboardHeader({
  userRole,
  nickname,
}: DashboardHeaderProps) {
  const { t } = useTranslation('common');
  const initials = initialsFor(nickname);

  return (
    <header
      className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40"
      role="banner"
    >
      <div className="container mx-auto px-5 py-3 flex items-center justify-between">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md"
          aria-label={t('aria.theralinkHome')}
        >
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </Link>

        <div className="flex items-center gap-2" role="group" aria-label={t('aria.userActions')}>
          <MessageNotificationBell />

          {userRole === 'therapist' && (
            <Link
              to="/therapist"
              aria-label="Therapist console"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Console</span>
            </Link>
          )}

          {userRole === 'admin' && (
            <Link
              to="/admin"
              aria-label="Admin console"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-foreground text-background text-xs font-medium font-sans hover:bg-foreground/90 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <Link
            to="/profile"
            aria-label="Open profile"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            style={{
              background: 'linear-gradient(135deg, #4a7c6a, #2d6b5a)',
              fontWeight: 600,
              fontSize: '13px',
            }}
          >
            {initials}
          </Link>
        </div>
      </div>
    </header>
  );
}
