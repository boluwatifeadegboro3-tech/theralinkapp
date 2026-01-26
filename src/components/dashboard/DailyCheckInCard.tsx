import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DashboardIllustration } from './DashboardIllustration';

interface DailyCheckInCardProps {
  todayCheckedIn: boolean;
  hasRiskFlag: boolean;
}

export const DailyCheckInCard = memo(function DailyCheckInCard({ todayCheckedIn, hasRiskFlag }: DailyCheckInCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <div 
      className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <DashboardIllustration 
        type="check-in" 
        size="lg"
        variant={todayCheckedIn ? 'success' : 'primary'}
        className={todayCheckedIn ? 'opacity-80' : ''}
      />
      
      <h3 className="text-lg font-semibold mt-4 mb-1.5 text-foreground">
        {t('checkIn.title')}
      </h3>
      
      <p className="text-sm text-muted-foreground mb-4 max-w-[200px]">
        {todayCheckedIn 
          ? t('status.checkedIn')
          : t('checkIn.description')
        }
      </p>
      
      <Link to="/check-in" className="w-full max-w-[200px]">
        <Button 
          variant={todayCheckedIn ? 'outline' : 'hero'} 
          className="w-full rounded-full"
          disabled={hasRiskFlag}
        >
          {todayCheckedIn && <span className="mr-1">✓</span>}
          {t('checkIn.button')}
        </Button>
      </Link>
    </div>
  );
});
