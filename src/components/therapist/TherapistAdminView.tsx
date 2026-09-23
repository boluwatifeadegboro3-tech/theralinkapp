import { useTranslation } from 'react-i18next';
import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { ModerationTab } from './ModerationTab';

export function TherapistAdminView() {
  const { t } = useTranslation('therapist');
  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-foreground">{t('therapistAdminView.title')}</h2>
        <p className="text-sm text-muted-foreground mt-1">{t('therapistAdminView.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <TherapistSubscriptionCard />
        </div>
        <div>
          <ModerationTab />
        </div>
      </div>
    </div>
  );
}
