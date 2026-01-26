import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardIllustration } from './DashboardIllustration';

interface AISupportBannerProps {
  hasRiskFlag: boolean;
}

export function AISupportBanner({ hasRiskFlag }: AISupportBannerProps) {
  const { t } = useTranslation('dashboard');

  if (hasRiskFlag) return null;

  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-card border border-border/50 shadow-sm">
        <DashboardIllustration 
          type="ai-support" 
          size="md"
          variant="primary"
        />
        
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-lg font-semibold mb-1.5 text-foreground">
            {t('aiSupport.title')}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md">
            {t('aiSupport.description')}
          </p>
        </div>
        
        <Link to="/support-chat" className="w-full sm:w-auto">
          <Button variant="hero" className="w-full sm:w-auto rounded-full">
            <MessageCircle className="w-4 h-4 mr-2" />
            {t('aiSupport.button')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
