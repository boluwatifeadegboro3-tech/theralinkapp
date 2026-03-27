import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { TherapistTier } from '@/lib/therapistSubscription';

interface SubscriptionStatusBannerProps {
  tier: TherapistTier;
  currentClientCount: number;
  clientLimit: number;
  usagePercentage: number;
  isNearLimit: boolean;
  onUpgrade: () => void;
}

export function SubscriptionStatusBanner({
  tier,
  currentClientCount,
  clientLimit,
  usagePercentage,
  isNearLimit,
  onUpgrade,
}: SubscriptionStatusBannerProps) {
  const tierLabels: Record<TherapistTier, string> = {
    free: 'Free Trial',
    starter: 'Starter',
    pro: 'Pro',
    enterprise: 'Enterprise',
  };

  return (
    <div className={`flex items-center gap-3 rounded-lg border px-3 py-2 mb-4 text-sm ${isNearLimit ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' : 'border-border bg-card/50'}`}>
      <Crown className={`h-4 w-4 shrink-0 ${tier !== 'free' ? 'text-primary' : 'text-muted-foreground'}`} />
      <span className="font-medium">{tierLabels[tier]}</span>
      <span className="text-muted-foreground text-xs">
        {currentClientCount}/{clientLimit === Infinity ? '∞' : clientLimit}
      </span>
      <Progress value={usagePercentage} className={`w-16 h-1.5 ${isNearLimit ? '[&>div]:bg-amber-500' : ''}`} />
      {tier === 'free' && (
        <Button size="sm" variant="outline" onClick={onUpgrade} className="ml-auto h-7 text-xs px-2">
          Upgrade
        </Button>
      )}
    </div>
  );
}
