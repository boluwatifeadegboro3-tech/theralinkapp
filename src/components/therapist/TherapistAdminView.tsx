import { ModerationTab } from './ModerationTab';
import { TherapistBillingHub } from './TherapistBillingHub';

export function TherapistAdminView() {
  return (
    <div className="min-w-0 p-4 sm:p-6 space-y-8">
      <TherapistBillingHub />
      <div className="flex flex-col gap-6">
        <div>
          <ModerationTab />
        </div>
      </div>
    </div>
  );
}
