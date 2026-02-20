import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BookOpen, Flame } from 'lucide-react';
import { CheckInStreak } from './CheckInStreak';

interface DashboardGreetingProps {
  nickname: string | null;
  todayCheckedIn: boolean;
  checkIns?: { created_at: string }[];
}

export function DashboardGreeting({ nickname, todayCheckedIn, checkIns = [] }: DashboardGreetingProps) {
  const { t } = useTranslation('dashboard');

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  return (
    <div className="mb-8">
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
        {greeting()}{nickname ? `, ${nickname}` : ''}
      </h1>
      <div className="flex items-center gap-3 flex-wrap">
        <p className="text-muted-foreground">
          {todayCheckedIn 
            ? t('status.checkedIn')
            : t('status.notCheckedIn')
          }
        </p>
        <CheckInStreak checkIns={checkIns} />
      </div>
      <div className="flex items-center gap-3 mt-2">
        <Link to="/journal" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
          <BookOpen className="h-3.5 w-3.5" />
          View Journal
        </Link>
        <Link to="/activity" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
          <Flame className="h-3.5 w-3.5" />
          View Activity
        </Link>
      </div>
    </div>
  );
}
