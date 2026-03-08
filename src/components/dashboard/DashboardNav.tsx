import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface DashboardNavProps {
  hasOrganization: boolean;
}

export function DashboardNav({ hasOrganization }: DashboardNavProps) {
  const { t } = useTranslation('common');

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
    </nav>
  );
}
