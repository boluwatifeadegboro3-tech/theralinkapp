import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface DashboardNavProps {
  hasOrganization: boolean;
}

export function DashboardNav({ hasOrganization }: DashboardNavProps) {
  const { t } = useTranslation('common');
  const { profile } = useAuth();

  const isNewUser = profile?.created_at
    ? (new Date().getTime() - new Date(profile.created_at).getTime()) < 30 * 24 * 60 * 60 * 1000
    : false;

  return (
    <nav className="hidden md:flex items-center gap-6">
      <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.circles')}
      </Link>
      <Link to="/skill-library" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.skills')}
      </Link>
      <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.getHelp')}
      </Link>
      <Link to="/reflections" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.reflections')}
      </Link>
      {hasOrganization && (
        <Link to="/enterprise" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          {t('nav.enterprise')}
        </Link>
      )}
      {isNewUser && (
        <Link
          to="/guide"
          className="flex items-center gap-1.5 text-sm text-primary font-medium hover:text-primary/80 transition-colors"
        >
          <span className="relative">
            <Compass className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          Explore
        </Link>
      )}
    </nav>
  );
}
