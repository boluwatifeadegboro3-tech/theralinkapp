import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';

interface TracksHeaderProps {
  showDashboardLink?: boolean;
}

export function TracksHeader({ showDashboardLink = true }: TracksHeaderProps) {
  const { t } = useTranslation('common');

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <TheralinkLogo size="lg" />
          <span className="text-base font-bold text-foreground">THERALINK</span>
        </Link>
        {showDashboardLink && (
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('nav.dashboard')}
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
