import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Crown, Users, Check, Zap, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { THERAPIST_TIERS, THERAPIST_PRICING } from '@/lib/therapistSubscription';

interface TherapistSubscriptionCardProps {
  compact?: boolean;
}

export function TherapistSubscriptionCard({ compact = false }: TherapistSubscriptionCardProps) {
  const { t } = useTranslation('therapist');
  const {
    status,
    loading,
    checkoutLoading,
    usagePercentage,
    isNearLimit,
    tierConfig,
    createCheckout,
    openCustomerPortal,
  } = useTherapistSubscription();

  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly');

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!status) return null;

  const isPaid = status.tier !== 'free';
  // The backend sends 999999 as its "unlimited" sentinel (Infinity isn't
  // JSON-serializable), not the JS value Infinity.
  const isUnlimited = status.clientLimit >= 999999;

  // Compact status display
  if (compact) {
    return (
      <Card className={`border-2 ${isPaid ? 'border-primary/30 bg-primary/5' : 'border-border'}`}>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className={`h-5 w-5 ${isPaid ? 'text-primary' : 'text-muted-foreground'}`} />
              <div>
                <p className="font-medium">{tierConfig.name}</p>
                <p className="text-sm text-muted-foreground">
                  {t('therapistSubscriptionCard.clientsCount', {
                    current: status.currentClientCount,
                    limit: isUnlimited ? t('therapistSubscriptionCard.unlimited') : status.clientLimit,
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={usagePercentage} className="w-24" aria-label={t('therapistSubscriptionCard.clientUsage')} />
              {isPaid ? (
                <Button variant="outline" size="sm" onClick={openCustomerPortal}>
                  {t('therapistSubscriptionCard.manage')}
                </Button>
              ) : (
                <Button size="sm" onClick={() => createCheckout('starter', 'monthly')}>
                  {t('therapistSubscriptionCard.upgrade')}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Current subscription status card for paid tiers
  if (isPaid) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              <CardTitle>{tierConfig.name} {t('therapistSubscriptionCard.planSuffix')}</CardTitle>
            </div>
            <Badge variant="default">{t('therapistSubscriptionCard.active')}</Badge>
          </div>
          <CardDescription>
            {status.pilotUntil
              ? t('therapistSubscriptionCard.pilotUntil', 'Free as part of the Theralink pilot until {{date}}. You will not be charged.', { date: new Date(status.pilotUntil).toLocaleDateString() })
              : status.subscriptionEnd
              ? t('therapistSubscriptionCard.renews', { date: new Date(status.subscriptionEnd).toLocaleDateString() })
              : t('therapistSubscriptionCard.activeSubscription')
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {t('therapistSubscriptionCard.clientUsage')}
              </span>
              <span className={isNearLimit ? 'text-amber-600 font-medium' : ''}>
                {status.currentClientCount} / {isUnlimited ? t('therapistSubscriptionCard.unlimited') : status.clientLimit}
              </span>
            </div>
            {!isUnlimited && (
              <Progress
                value={usagePercentage}
                className={isNearLimit ? '[&>div]:bg-amber-500' : ''}
                aria-label={t('therapistSubscriptionCard.clientUsage')}
              />
            )}
            {isNearLimit && (
              <p className="text-sm text-amber-600 mt-2">
                {t('therapistSubscriptionCard.nearLimitWarning')}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={openCustomerPortal}>
              {t('therapistSubscriptionCard.manageSubscription')}
            </Button>
            {status.tier === 'starter' && (
              <Button
                className="flex-1"
                onClick={() => createCheckout('pro', billingInterval)}
                disabled={checkoutLoading}
              >
                <Zap className="h-4 w-4 mr-1" />
                {t('therapistSubscriptionCard.upgradeToPro')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Upgrade cards for free tier. 3-column layout
  return (
    <div className="space-y-4">
      <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Users className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">
                {t('therapistSubscriptionCard.freeEarlyAccess', { current: status.currentClientCount, limit: status.clientLimit })}
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                {t('therapistSubscriptionCard.upgradeUnlock')}
              </p>
              <Progress value={usagePercentage} className="mt-2 [&>div]:bg-amber-500" aria-label={t('therapistSubscriptionCard.clientUsage')} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2 mb-4 justify-center">
        <Button
          variant={billingInterval === 'monthly' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setBillingInterval('monthly')}
        >
          {t('therapistSubscriptionCard.monthly')}
        </Button>
        <Button
          variant={billingInterval === 'annual' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setBillingInterval('annual')}
        >
          {t('therapistSubscriptionCard.annual')}
          <Badge variant="secondary" className="ml-1 text-xs">{t('therapistSubscriptionCard.saveUpTo')}</Badge>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* Free Plan */}
        <Card className="border-2 border-border">
          <CardHeader>
            <CardTitle>{t('therapistSubscriptionCard.free')}</CardTitle>
            <CardDescription>{t('therapistSubscriptionCard.freeDesc')}</CardDescription>
            <div className="pt-2">
              <span className="text-3xl font-bold">£0</span>
              <span className="text-muted-foreground">/mo</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {THERAPIST_TIERS.free.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-muted-foreground" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button className="w-full" variant="outline" disabled>
              {t('therapistSubscriptionCard.currentPlan')}
            </Button>
          </CardContent>
        </Card>

        {/* Starter Plan */}
        <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-colors">
          <CardHeader>
            <CardTitle>{t('therapistSubscriptionCard.starter')}</CardTitle>
            <CardDescription>{t('therapistSubscriptionCard.starterDesc')}</CardDescription>
            <div className="pt-2">
              <span className="text-3xl font-bold">
                £{billingInterval === 'monthly'
                  ? THERAPIST_PRICING.starter_monthly.amount
                  : THERAPIST_PRICING.starter_annual.amount}
              </span>
              <span className="text-muted-foreground">/{billingInterval === 'monthly' ? 'mo' : 'yr'}</span>
              {billingInterval === 'annual' && THERAPIST_PRICING.starter_annual.savings && (
                <Badge variant="secondary" className="ml-2">{THERAPIST_PRICING.starter_annual.savings}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {THERAPIST_TIERS.starter.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              className="w-full"
              onClick={() => createCheckout('starter', billingInterval)}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? t('therapistSubscriptionCard.loadingEllipsis') : t('therapistSubscriptionCard.getStarted')}
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>

        {/* Pro Plan */}
        <Card className="relative overflow-hidden border-2 border-primary bg-primary/5 sm:col-span-2 xl:col-span-1">
          <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-3 py-1 text-xs font-medium rounded-bl-lg">
            {t('therapistSubscriptionCard.bestValue')}
          </div>

          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              {t('therapistSubscriptionCard.pro')}
            </CardTitle>
            <CardDescription>{t('therapistSubscriptionCard.proDesc')}</CardDescription>
            <div className="pt-2">
              <span className="text-3xl font-bold">
                £{billingInterval === 'monthly'
                  ? THERAPIST_PRICING.pro_monthly.amount
                  : THERAPIST_PRICING.pro_annual.amount}
              </span>
              <span className="text-muted-foreground">/{billingInterval === 'monthly' ? 'mo' : 'yr'}</span>
              {billingInterval === 'annual' && THERAPIST_PRICING.pro_annual.savings && (
                <Badge variant="secondary" className="ml-2">{THERAPIST_PRICING.pro_annual.savings}</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {THERAPIST_TIERS.pro.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              className="w-full"
              variant="default"
              onClick={() => createCheckout('pro', billingInterval)}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? t('therapistSubscriptionCard.loadingEllipsis') : t('therapistSubscriptionCard.upgradeToPro')}
              <Zap className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
