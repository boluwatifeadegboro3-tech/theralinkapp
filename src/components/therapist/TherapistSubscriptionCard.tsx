import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Crown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { THERAPIST_PRICING } from '@/lib/therapistSubscription';
import { dateLanguage } from '@/lib/dateFormat';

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

  const plans = [
    { tier: 'free' as const, name: t('therapistSubscriptionCard.free'), desc: t('therapistSubscriptionCard.freeLimit', 'Up to 3 clients'), price: 0, rank: 0 },
    {
      tier: 'starter' as const, name: t('therapistSubscriptionCard.starter'), desc: t('therapistSubscriptionCard.starterLimit', 'Up to 10 clients'), rank: 1,
      price: billingInterval === 'monthly' ? THERAPIST_PRICING.starter_monthly.amount : THERAPIST_PRICING.starter_annual.amount,
    },
    {
      tier: 'pro' as const, name: t('therapistSubscriptionCard.pro'), desc: t('therapistSubscriptionCard.proDesc'), rank: 2, best: true,
      price: billingInterval === 'monthly' ? THERAPIST_PRICING.pro_monthly.amount : THERAPIST_PRICING.pro_annual.amount,
    },
  ];
  const currentRank = status.tier === 'pro' || status.tier === 'enterprise' ? 2 : status.tier === 'starter' ? 1 : 0;
  const canUpgrade = currentRank < 2;
  const per = billingInterval === 'monthly' ? t('therapistSubscriptionCard.perMonth', '/mo') : t('therapistSubscriptionCard.perYear', '/yr');

  return (
    <div className="space-y-6">
      <section aria-labelledby="your-plan-title" className="rounded-3xl bg-forest p-5 text-forest-foreground">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-75">{t('therapistSubscriptionCard.yourPlan', 'Your plan')}</p>
        <h2 id="your-plan-title" className="mt-1 font-display text-[28px] leading-tight">{tierConfig.name}</h2>
        {isPaid && (
          <p className="mt-1 text-[13px] opacity-85">
            {status.pilotUntil
              ? t('therapistSubscriptionCard.pilotUntil', 'Free as part of the Theralink pilot until {{date}}. You will not be charged.', { date: new Date(status.pilotUntil).toLocaleDateString(dateLanguage()) })
              : status.subscriptionEnd
                ? t('therapistSubscriptionCard.renews', { date: new Date(status.subscriptionEnd).toLocaleDateString(dateLanguage()) })
                : t('therapistSubscriptionCard.activeSubscription')}
          </p>
        )}
        <p className="mt-3 text-[13px] opacity-90">
          {isUnlimited
            ? t('therapistSubscriptionCard.clientsUnlimited', '{{current}} clients · no limit', { current: status.currentClientCount ?? 0 })
            : t('therapistSubscriptionCard.clientsOf', '{{current}} of {{limit}} clients', { current: status.currentClientCount ?? 0, limit: status.clientLimit ?? tierConfig.clientLimit })}
        </p>
        {!isUnlimited && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-forest-foreground/20" role="progressbar" aria-valuenow={Math.round(usagePercentage || 0)} aria-valuemin={0} aria-valuemax={100} aria-label={t('therapistSubscriptionCard.clientUsage')}>
            <div className="h-full rounded-full bg-forest-foreground/80" style={{ width: `${Math.min(100, usagePercentage || 0)}%` }} />
          </div>
        )}
        {isNearLimit && <p className="mt-2 text-[13px]">{t('therapistSubscriptionCard.nearLimitShort', 'You are close to your client limit.')}</p>}
        {isPaid && (
          <Button variant="outline" size="sm" className="mt-4 border-forest-foreground/40 bg-transparent text-forest-foreground hover:bg-forest-foreground/10 hover:text-forest-foreground" onClick={openCustomerPortal}>
            {t('therapistSubscriptionCard.manageSubscription')}
          </Button>
        )}
      </section>

      {canUpgrade && (
        <>
          <div role="group" aria-label={t('therapistSubscriptionCard.billingPeriod', 'Billing period')} className="mx-auto flex w-max rounded-full bg-muted p-1">
            {(['monthly', 'annual'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={billingInterval === value}
                onClick={() => setBillingInterval(value)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${billingInterval === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
              >
                {value === 'monthly' ? t('therapistSubscriptionCard.monthly') : t('therapistSubscriptionCard.annualSave', 'Annual · save 30%')}
              </button>
            ))}
          </div>

          <section aria-labelledby="compare-plans" className="space-y-2.5">
            <h2 id="compare-plans" className="px-1 font-display text-[22px] leading-tight text-foreground">{t('therapistSubscriptionCard.comparePlans', 'Compare plans')}</h2>
            <ul className="overflow-hidden rounded-2xl border border-border/70 bg-card">
              {plans.map((plan) => (
                <li key={plan.tier} className="flex items-center gap-3 border-b border-border/60 px-4 py-4 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
                      {plan.name}
                      {plan.best && <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[10.5px] font-semibold text-forest">{t('therapistSubscriptionCard.bestValueShort', 'Best value')}</span>}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">{plan.desc}</p>
                  </div>
                  <p className="whitespace-nowrap font-display text-[20px] text-foreground">£{plan.price}<span className="font-sans text-xs text-muted-foreground">{plan.price ? per : t('therapistSubscriptionCard.perMonth', '/mo')}</span></p>
                  {plan.rank === currentRank ? (
                    <span className="rounded-full bg-forest/10 px-2.5 py-1 text-[11.5px] font-semibold text-forest">{t('therapistSubscriptionCard.current', 'Current')}</span>
                  ) : plan.rank > currentRank && plan.tier !== 'free' ? (
                    <Button
                      size="sm"
                      variant={plan.best ? 'default' : 'outline'}
                      className="rounded-full"
                      onClick={() => createCheckout(plan.tier as 'starter' | 'pro', billingInterval)}
                      disabled={checkoutLoading}
                      aria-label={t('therapistSubscriptionCard.chooseAria', 'Choose {{plan}}', { plan: plan.name })}
                    >
                      {checkoutLoading ? t('therapistSubscriptionCard.loadingEllipsis') : t('therapistSubscriptionCard.choose', 'Choose')}
                    </Button>
                  ) : <span className="w-[60px]" aria-hidden="true" />}
                </li>
              ))}
            </ul>
            <p className="px-1 text-[12.5px] leading-5 text-muted-foreground">
              {t('therapistSubscriptionCard.everyPlan', 'Every plan includes the full dashboard, tools, progress tracking and AI session prep. Pro also lets you join the paid moderator programme.')}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
