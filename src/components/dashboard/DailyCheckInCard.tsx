import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';

interface DailyCheckInCardProps {
  todayCheckedIn: boolean;
  hasRiskFlag: boolean;
}

export const DailyCheckInCard = memo(function DailyCheckInCard({ todayCheckedIn, hasRiskFlag }: DailyCheckInCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <Card className={`border-2 transition-colors ${
      todayCheckedIn ? 'border-success/30 bg-success/5' : 'border-primary/30 bg-primary/5'
    }`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className={`h-5 w-5 ${todayCheckedIn ? 'text-success' : 'text-primary'}`} />
          {t('checkIn.title')}
          <FeatureInfo info={t('featureInfo.checkIn')} />
        </CardTitle>
        <CardDescription>
          {todayCheckedIn 
            ? t('status.checkedIn')
            : t('checkIn.description')
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link to="/check-in">
          <Button 
            variant={todayCheckedIn ? 'outline' : 'hero'} 
            className="w-full"
            disabled={hasRiskFlag}
          >
            {todayCheckedIn ? t('checkIn.buttonAgain') : t('checkIn.button')}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
});
