import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useSay } from '@/i18n/plain';

interface TracksHeaderProps {
  showDashboardLink?: boolean;
}

export function TracksHeader({ showDashboardLink = true }: TracksHeaderProps) {
  const say = useSay();
  const { t } = useTranslation('common');

  return (
    <header className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-xl tracking-tight text-foreground">
            Thera<span className="text-primary">{say('link')}</span>
          </span>
        </Link>
        {showDashboardLink && <SmartBackButton label={t('nav.back')} />}
      </div>
    </header>
  );
}
