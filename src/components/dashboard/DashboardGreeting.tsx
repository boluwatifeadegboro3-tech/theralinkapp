import { useTranslation } from 'react-i18next';

interface DashboardGreetingProps {
  nickname: string | null;
  todayCheckedIn: boolean;
  checkIns?: { created_at: string }[];
}

export function DashboardGreeting({ nickname, todayCheckedIn }: DashboardGreetingProps) {
  const { t } = useTranslation('dashboard');

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('greeting.morning');
    if (hour < 18) return t('greeting.afternoon');
    return t('greeting.evening');
  };

  return (
    <div className="mb-2">
      <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
        {greeting()}{nickname ? `, ${nickname}` : ''}
      </h1>
      <p className="text-sm text-muted-foreground">
        {todayCheckedIn 
          ? t('status.checkedIn')
          : t('status.notCheckedIn')
        }
      </p>
    </div>
  );
}
