import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useTherapistAlertsCount } from '@/hooks/useTherapistAlertsCount';
import { TimeSavedBadge } from '@/components/therapist/TimeSavedBadge';
import { therapistInitials } from '@/lib/therapistName';

interface TherapistHeaderProps {
  onInviteClient?: () => void;
  onNewAssignment?: () => void;
  onSearch?: (query: string) => void;
}


export function TherapistHeader(_props: TherapistHeaderProps) {
  const { profile } = useAuth();
  const { count: alertsCount } = useTherapistAlertsCount();
  const initials = therapistInitials(profile as any) || 'TL';

  return (
    <header className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40">
      <div className="container mx-auto px-5 py-3 flex items-center justify-between gap-3">
        <Link to="/therapist" className="flex items-center gap-2 shrink-0">
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <TimeSavedBadge />
          {alertsCount > 0 && (
            <Link
              to="/therapist?view=clients"
              aria-label={`${alertsCount} alerts`}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-secondary/15 text-secondary text-xs font-medium font-sans hover:bg-secondary/25 transition-colors"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {alertsCount} alert{alertsCount === 1 ? '' : 's'}
            </Link>
          )}

          <Link
            to="/therapist?view=settings"
            aria-label="Profile settings"
            className="w-9 h-9 rounded-full flex items-center justify-center text-cream text-xs font-semibold font-sans"
            style={{ background: 'linear-gradient(135deg, hsl(var(--sage)), #6a9c8a)' }}
          >
            {initials}
          </Link>
        </div>
      </div>
    </header>
  );
}
