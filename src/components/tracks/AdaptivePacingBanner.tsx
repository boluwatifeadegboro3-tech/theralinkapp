import { Card, CardContent } from '@/components/ui/card';
import { Pause } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface AdaptivePacingBannerProps {
  pacingMode: 'slow' | 'stabilize';
}

export function AdaptivePacingBanner({ pacingMode }: AdaptivePacingBannerProps) {
  const { t } = useTranslation('tracks');
  const message = pacingMode === 'stabilize'
    ? t('adaptivePacingBanner.stabilizeMessage')
    : t('adaptivePacingBanner.slowMessage');

  return (
    <Card className="animate-fade-in bg-amber-500/5 border-amber-500/20">
      <CardContent className="py-3 flex items-center gap-3">
        <Pause className="h-5 w-5 text-amber-500 shrink-0" />
        <div>
          <p className="text-sm text-foreground font-medium">{message}</p>
          <p className="text-xs text-muted-foreground">{t('adaptivePacingBanner.lowDaysCount')}</p>
        </div>
      </CardContent>
    </Card>
  );
}
