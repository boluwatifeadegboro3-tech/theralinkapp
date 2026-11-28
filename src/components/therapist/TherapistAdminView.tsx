import { useTranslation } from 'react-i18next';
import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { ModerationTab } from './ModerationTab';
import { TherapistBillingHub } from './TherapistBillingHub';

export function TherapistAdminView() {
  const { t } = useTranslation('therapist');
  return (
    <div className="p-6 space-y-8">
      <TherapistBillingHub />
      <div className="flex flex-col gap-6">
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
