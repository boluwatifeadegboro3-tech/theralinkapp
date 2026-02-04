import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';

interface AISupportBannerProps {
  hasRiskFlag: boolean;
}

export function AISupportBanner({ hasRiskFlag }: AISupportBannerProps) {
  const { t } = useTranslation('dashboard');

  if (hasRiskFlag) return null;

  return (
    <div className="mb-6">
      <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/30">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                  {t('aiSupport.title')}
                  <FeatureInfo info={t('featureInfo.thera')} />
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t('aiSupport.description')}
                </p>
              </div>
            </div>
            <Link to="/support-chat" className="w-full sm:w-auto">
              <Button variant="hero" className="w-full sm:w-auto">
                <MessageCircle className="w-4 h-4 mr-2" />
                {t('aiSupport.button')}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
