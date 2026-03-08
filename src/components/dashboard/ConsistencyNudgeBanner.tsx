import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConsistencyNudgeBannerProps {
  lastCheckInDaysAgo: number | null;
  todayCheckedIn: boolean;
}

export function ConsistencyNudgeBanner({ lastCheckInDaysAgo, todayCheckedIn }: ConsistencyNudgeBannerProps) {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');

  if (todayCheckedIn || lastCheckInDaysAgo === null || lastCheckInDaysAgo < 2) {
    return null;
  }

  return (
    <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-start gap-3">
      <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="font-medium text-foreground">
          {tCommon('time.daysAgo', { count: lastCheckInDaysAgo })}
        </p>
        <p className="text-sm text-muted-foreground">
          {t('checkIn.description')}
        </p>
      </div>
      <Button variant="hero" size="sm" asChild>
        <Link to="/check-in">{t('checkIn.button')}</Link>
      </Button>
    </div>
  );
}
