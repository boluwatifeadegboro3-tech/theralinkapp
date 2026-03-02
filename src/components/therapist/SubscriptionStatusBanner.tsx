import { Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
    starter: 'Starter Plan',
    pro: 'Pro Plan',
    enterprise: 'Enterprise',
  };

  return (
    <Card className={`mb-6 ${isNearLimit ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' : 'border-primary/20'}`}>
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Crown className={`h-5 w-5 ${tier !== 'free' ? 'text-primary' : 'text-muted-foreground'}`} />
            <div>
              <p className="font-medium">{tierLabels[tier]}</p>
              <p className="text-sm text-muted-foreground">
                {currentClientCount}/{clientLimit === Infinity ? 'Unlimited' : clientLimit} clients
                {isNearLimit && ' • Approaching limit'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Progress 
              value={usagePercentage} 
              className={`w-24 ${isNearLimit ? '[&>div]:bg-amber-500' : ''}`} 
            />
            {tier === 'free' && (
              <Button size="sm" onClick={onUpgrade}>
                Upgrade
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
