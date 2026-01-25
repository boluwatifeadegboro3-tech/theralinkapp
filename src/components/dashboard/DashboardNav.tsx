import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface DashboardNavProps {
  userRole: string | null;
  hasOrganization: boolean;
}

export function DashboardNav({ userRole, hasOrganization }: DashboardNavProps) {
  const { t: tCommon } = useTranslation('common');

  return (
    <nav className="hidden md:flex items-center gap-6">
      <Link to="/tracks" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {tCommon('nav.tracks')}
      </Link>
      <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {tCommon('nav.circles')}
      </Link>
      <Link to="/skill-library" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {tCommon('nav.skills')}
      </Link>
      <Link to="/therapists" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        Find a Therapist
      </Link>
      <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
        {tCommon('nav.getHelp')}
      </Link>
      {(userRole === 'therapist' || userRole === 'admin') && (
        <Link to="/therapist" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Therapist Portal
        </Link>
      )}
      {(userRole === 'moderator' || userRole === 'admin') && (
        <Link to="/moderator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Moderation
        </Link>
      )}
      {userRole === 'admin' && (
        <Link to="/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Admin
        </Link>
      )}
      {(userRole === 'admin' || hasOrganization) && (
        <Link to="/enterprise" className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Enterprise
        </Link>
      )}
    </nav>
  );
}
