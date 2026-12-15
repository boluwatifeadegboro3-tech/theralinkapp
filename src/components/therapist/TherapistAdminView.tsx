import { ModerationTab } from './ModerationTab';
import { TherapistBillingHub } from './TherapistBillingHub';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';

export function TherapistAdminView() {
  const { status, tierConfig } = useTherapistSubscription();
  const unlimited = (status?.clientLimit ?? 0) >= 999999;
  const planPill = status ? (
    <span className="inline-flex rounded-full border border-background/35 bg-background/15 px-3 py-1 text-[12.5px] font-semibold text-background backdrop-blur-sm">
      {tierConfig.name} · {unlimited ? `${status.currentClientCount ?? 0} clients` : `${status.currentClientCount ?? 0} of ${status.clientLimit ?? tierConfig.clientLimit} clients`}
    </span>
  ) : null;
  return (
    <div className="min-w-0 p-4 sm:p-6">
      {/* Plan-dependent extras live with the plan, not under every billing section. */}
      <TherapistBillingHub planExtras={<ModerationTab />} planPill={planPill} />
    </div>
  );
}
