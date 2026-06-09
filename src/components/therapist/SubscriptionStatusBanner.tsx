import { Crown, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { TherapistTier } from '@/lib/therapistSubscription';

interface SubscriptionStatusBannerProps {
  tier: TherapistTier;
  currentClientCount: number;
  clientLimit: number;
  usagePercentage: number;
  isNearLimit: boolean;
  isLapsed?: boolean;
  onUpgrade: () => void;
  onManageBilling?: () => void;
}

export function SubscriptionStatusBanner({
  tier,
  currentClientCount,
  clientLimit,
  usagePercentage,
  isNearLimit,
  isLapsed = false,
  onUpgrade,
  onManageBilling,
}: SubscriptionStatusBannerProps) {
  const tierLabels: Record<TherapistTier, string> = {
    free: 'Free (Early Access)',
    starter: 'Starter',
    pro: 'Pro',
    enterprise: 'Enterprise',
  };

  if (isLapsed) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-3.5 py-2.5 text-sm">
        <div className="w-6 h-6 rounded-full flex items-center justify-center bg-destructive/10">
          <AlertTriangle className="h-3 w-3 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-medium text-xs text-destructive">Payment failed — {tierLabels[tier]} paused</span>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Access limited to 3 of your {currentClientCount} clients. All client data is safe.
          </p>
        </div>
        <Button size="sm" variant="destructive" onClick={onManageBilling ?? onUpgrade} className="h-6 text-[11px] px-2.5 rounded-full">
          Update billing
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${isNearLimit ? 'border-amber-400/40 bg-amber-50/60 dark:bg-amber-950/20' : 'border-border/60 bg-card/50'}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${tier !== 'free' ? 'bg-primary/10' : 'bg-muted'}`}>
        <Crown className={`h-3 w-3 ${tier !== 'free' ? 'text-primary' : 'text-muted-foreground'}`} />
      </div>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="font-medium text-xs">{tierLabels[tier]}</span>
        <span className="text-muted-foreground text-[11px]">
          {currentClientCount}/{clientLimit === Infinity ? '∞' : clientLimit}
        </span>
        <Progress value={usagePercentage} className={`w-14 h-1 ${isNearLimit ? '[&>div]:bg-amber-500' : ''}`} />
      </div>
      {tier === 'free' && (
        <Button size="sm" onClick={onUpgrade} className="h-6 text-[11px] px-2.5 rounded-full">
          Upgrade
        </Button>
      )}
    </div>
  );
}
