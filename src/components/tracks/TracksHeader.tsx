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
    <header className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </Link>
        {showDashboardLink && (
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="font-sans">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('nav.dashboard')}
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
