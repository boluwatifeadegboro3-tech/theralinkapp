import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Crown, Users, Check, Zap, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { THERAPIST_TIERS, THERAPIST_PRICING } from '@/lib/therapistSubscription';
import { useSay } from '@/i18n/plain';

interface TherapistUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: 'limit_reached' | 'approaching_limit' | 'upgrade';
}

export function TherapistUpgradeModal({
  open,
  onOpenChange,
  reason = 'upgrade'
}: TherapistUpgradeModalProps) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { status, checkoutLoading, createCheckout } = useTherapistSubscription();
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('annual');

  if (!status) return null;

  const isLimitReached = reason === 'limit_reached';
  const isApproachingLimit = reason === 'approaching_limit';

  const getTitle = () => {
    if (isLimitReached) return t('therapistUpgradeModal.titleLimitReached');
    if (isApproachingLimit) return t('therapistUpgradeModal.titleApproachingLimit');
    return t('therapistUpgradeModal.titleUpgrade');
  };

  const getDescription = () => {
    if (isLimitReached) {
      return t('therapistUpgradeModal.descLimitReached', { limit: status.clientLimit });
    }
    if (isApproachingLimit) {
      return t('therapistUpgradeModal.descApproachingLimit', { current: status.currentClientCount, limit: status.clientLimit });
    }
    return t('therapistUpgradeModal.descUpgrade');
  };

  const showStarterPlan = status.tier === 'free';
  const showProPlan = status.tier === 'free' || status.tier === 'starter';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isLimitReached ? (
              <AlertTriangle className="h-5 w-5 text-warning" />
            ) : (
              <Crown className="h-5 w-5 text-primary" />
            )}
            {getTitle()}
          </DialogTitle>
          <DialogDescription>{getDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current usage */}
          <Card className="bg-muted/50">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{t('therapistUpgradeModal.currentUsage')}</span>
                </div>
                <span className="font-medium">
                  {t('therapistUpgradeModal.usageCount', {
                    current: status.currentClientCount,
                    limit: status.clientLimit === Infinity ? t('therapistUpgradeModal.unlimited') : status.clientLimit,
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Billing toggle */}
          <div className="flex gap-2 justify-center">
            <Button
              variant={billingInterval === 'monthly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setBillingInterval('monthly')}
            >
              {t('therapistUpgradeModal.monthly')}
            </Button>
            <Button
              variant={billingInterval === 'annual' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setBillingInterval('annual')}
            >
              {t('therapistUpgradeModal.annual')}
              <Badge variant="secondary" className="ml-1 text-xs">{t('therapistUpgradeModal.saveUpTo')}</Badge>
            </Button>
          </div>

          {/* 3-column plan comparison */}
          <div className="grid gap-4 md:grid-cols-3">
            {/* Free Plan. always shown as reference */}
            <Card className="border-2 border-border opacity-75">
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{t('therapistUpgradeModal.free')}</h3>
                  <p className="text-sm text-muted-foreground">{t('therapistUpgradeModal.currentPlanLabel')}</p>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">£0</span>
                    <span className="text-muted-foreground">{say('/mo')}</span>
                  </div>
                </div>
                <ul className="space-y-2">
                  {THERAPIST_TIERS.free.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-muted-foreground" />
                      {say(feature)}
                    </li>
                  ))}
                </ul>
                <Button className="w-full" variant="outline" disabled>
                  {t('therapistUpgradeModal.currentPlan')}
                </Button>
              </CardContent>
            </Card>

            {/* Starter Plan */}
            {showStarterPlan && (
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{t('therapistUpgradeModal.starter')}</h3>
                    <p className="text-sm text-muted-foreground">{t('therapistUpgradeModal.starterDesc')}</p>
                    <div className="mt-2">
                      <span className="text-2xl font-bold">
                        £{billingInterval === 'monthly'
                          ? THERAPIST_PRICING.starter_monthly.amount
                          : THERAPIST_PRICING.starter_annual.amount}
                      </span>
                      <span className="text-muted-foreground">/{billingInterval === 'monthly' ? 'mo' : 'yr'}</span>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {THERAPIST_TIERS.starter.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" />
                        {say(feature)}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => createCheckout('starter', billingInterval)}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? t('therapistUpgradeModal.loadingEllipsis') : t('therapistUpgradeModal.chooseStarter')}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Pro Plan */}
            {showProPlan && (
              <Card className="border-2 border-primary bg-primary/5 relative">
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-2 py-1 text-xs font-medium rounded-bl-lg">
                  {t('therapistUpgradeModal.recommended')}
                </div>
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Crown className="h-5 w-5 text-primary" />
                      {t('therapistUpgradeModal.pro')}
                    </h3>
                    <p className="text-sm text-muted-foreground">{t('therapistUpgradeModal.proDesc')}</p>
                    <div className="mt-2">
                      <span className="text-2xl font-bold">
                        £{billingInterval === 'monthly'
                          ? THERAPIST_PRICING.pro_monthly.amount
                          : THERAPIST_PRICING.pro_annual.amount}
                      </span>
                      <span className="text-muted-foreground">/{billingInterval === 'monthly' ? 'mo' : 'yr'}</span>
                      {billingInterval === 'annual' && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          {THERAPIST_PRICING.pro_annual.savings}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {THERAPIST_TIERS.pro.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary" />
                        {say(feature)}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    onClick={() => createCheckout('pro', billingInterval)}
                    disabled={checkoutLoading}
                  >
                    {checkoutLoading ? t('therapistUpgradeModal.loadingEllipsis') : (
                      <>
                        {t('therapistUpgradeModal.upgradeToPro')}
                        <Zap className="h-4 w-4 ml-1" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {t('therapistUpgradeModal.securePayment')}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
