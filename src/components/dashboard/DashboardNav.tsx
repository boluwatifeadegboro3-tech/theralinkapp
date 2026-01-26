import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface DashboardNavProps {
  userRole: string | null;
  hasOrganization: boolean;
}

export function DashboardNav({ userRole, hasOrganization }: DashboardNavProps) {
  const { t } = useTranslation('common');

  return (
    <nav className="hidden md:flex items-center gap-6">
      <Link to="/tracks" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.tracks')}
      </Link>
      <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.circles')}
      </Link>
      <Link to="/skill-library" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.skills')}
      </Link>
      <Link to="/therapists" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.findTherapist')}
      </Link>
      <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.getHelp')}
      </Link>
      {(userRole === 'therapist' || userRole === 'admin') && (
        <Link to="/therapist" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          {t('nav.therapistPortal')}
        </Link>
      )}
      {(userRole === 'moderator' || userRole === 'admin') && (
        <Link to="/moderator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          {t('nav.moderation')}
        </Link>
      )}
      {userRole === 'admin' && (
        <Link to="/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          {t('nav.admin')}
        </Link>
      )}
      <Link to="/enterprise" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {t('nav.enterprise')}
      </Link>
    </nav>
  );
}
