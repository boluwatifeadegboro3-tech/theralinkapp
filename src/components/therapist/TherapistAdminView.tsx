import { ModerationTab } from './ModerationTab';
import { TherapistBillingHub } from './TherapistBillingHub';

export function TherapistAdminView() {
  return (
    <div className="min-w-0 p-4 sm:p-6">
      {/* Plan-dependent extras live with the plan, not under every billing section. */}
      <TherapistBillingHub planExtras={<ModerationTab />} />
    </div>
  );
}
