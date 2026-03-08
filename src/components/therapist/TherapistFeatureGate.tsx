import { ReactNode, useEffect, useState } from 'react';
import { Lock, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { useSubscriptionContext } from '@/lib/subscription-context';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import type { TherapistTier } from '@/lib/therapistSubscription';

const TIER_ORDER: TherapistTier[] = ['free', 'starter', 'pro', 'enterprise'];

function meetsRequirement(current: TherapistTier | undefined, required: TherapistTier): boolean {
  if (!current) return false;
  return TIER_ORDER.indexOf(current) >= TIER_ORDER.indexOf(required);
}

const TIER_LABELS: Record<TherapistTier, string> = {
  free: 'Free',
  starter: 'Starter',
  pro: 'Pro',
  enterprise: 'Enterprise',
};

const TIER_PRICES: Record<TherapistTier, string> = {
  free: '',
  starter: '£29/mo',
  pro: '£79/mo',
  enterprise: 'Custom',
};

interface TherapistFeatureGateProps {
  requiredTier: TherapistTier;
  featureName: string;
  featureDescription?: string;
  children: ReactNode;
}

export function TherapistFeatureGate({
  requiredTier,
  featureName,
  featureDescription,
  children,
}: TherapistFeatureGateProps) {
  const { status, loading, createCheckout, checkoutLoading } = useTherapistSubscription();
  const { isAdmin, isModerator } = useSubscriptionContext();
  const { user } = useAuth();
  const [hasComplimentaryAccess, setHasComplimentaryAccess] = useState(false);
  const [grantChecked, setGrantChecked] = useState(false);

  useEffect(() => {
    if (!user) { setGrantChecked(true); return; }
    supabase
      .from('user_feature_grants')
      .select('expires_at')
      .eq('user_id', user.id)
      .eq('grant_type', 'premium')
      .maybeSingle()
      .then(({ data }) => {
        if (!data) { setHasComplimentaryAccess(false); }
        else {
          const expired = data.expires_at && new Date(data.expires_at) < new Date();
          setHasComplimentaryAccess(!expired);
        }
        setGrantChecked(true);
      });
  }, [user]);

  if (loading || !grantChecked) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-pulse text-muted-foreground text-sm">Loading...</div>
      </div>
    );
  }

  // Admins, moderators, and users with active complimentary access bypass all tier gates
  if (isAdmin || isModerator || hasComplimentaryAccess) {
    return <>{children}</>;
  }

  if (meetsRequirement(status?.tier, requiredTier)) {
    return <>{children}</>;
  }

  const handleUpgrade = () => {
    if (requiredTier === 'starter') {
      createCheckout('starter', 'monthly');
    } else if (requiredTier === 'pro') {
      createCheckout('pro', 'monthly');
    }
  };

  return (
    <Card className="border-dashed border-primary/30 bg-primary/5">
      <CardContent className="p-12 text-center space-y-4">
        <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <Lock className="h-6 w-6 text-primary" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-lg font-semibold text-foreground">{featureName}</h3>
            <Badge variant="secondary" className="text-xs">
              {TIER_LABELS[requiredTier]} {TIER_PRICES[requiredTier]}
            </Badge>
          </div>
          {featureDescription && (
            <p className="text-sm text-muted-foreground max-w-md mx-auto">{featureDescription}</p>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          You're on the <strong>{TIER_LABELS[status?.tier ?? 'free']}</strong> plan. Upgrade to{' '}
          <strong>{TIER_LABELS[requiredTier]}</strong> to unlock this feature.
        </p>
        <Button onClick={handleUpgrade} disabled={checkoutLoading} className="gap-2">
          <Zap className="h-4 w-4" />
          {checkoutLoading ? 'Redirecting...' : `Upgrade to ${TIER_LABELS[requiredTier]}`}
        </Button>
      </CardContent>
    </Card>
  );
}
