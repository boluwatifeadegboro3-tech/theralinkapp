import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Check, Sparkles, Zap, Crown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '@/hooks/useSubscription';
import { SUBSCRIPTION_TIERS, PRICING } from '@/lib/subscription';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionCardProps {
  compact?: boolean;
}

export function SubscriptionCard({ compact = false }: SubscriptionCardProps) {
  const { t } = useTranslation('subscription');
  const { tier, isPremium, subscriptionEnd, loading, createCheckout, openCustomerPortal } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'annual' | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const { toast } = useToast();

  const handleSubscribe = async (priceType: 'monthly' | 'annual') => {
    try {
      setCheckoutLoading(priceType);
      await createCheckout(priceType);
    } catch (error) {
      toast({
        title: t('subscriptionCard.checkoutErrorTitle'),
        description: t('subscriptionCard.checkoutErrorDesc'),
        variant: 'destructive',
      });
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleManage = async () => {
    try {
      setCheckoutLoading('monthly');
      await openCustomerPortal();
    } catch (error) {
      toast({
        title: t('subscriptionCard.checkoutErrorTitle'),
        description: t('subscriptionCard.manageErrorDesc'),
        variant: 'destructive',
      });
    } finally {
      setCheckoutLoading(null);
    }
  };

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-2/3 mt-2" />
        </CardHeader>
      </Card>
    );
  }

  // If user has an active Stripe subscription, show manage option
  if (isPremium && tier !== 'free' && subscriptionEnd) {
    return (
      <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">{t('subscriptionCard.premiumActive')}</CardTitle>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              {SUBSCRIPTION_TIERS[tier].name}
            </Badge>
          </div>
          {subscriptionEnd && (
            <CardDescription>
              {t('subscriptionCard.renewsOn', { date: new Date(subscriptionEnd).toLocaleDateString() })}
            </CardDescription>
          )}
        </CardHeader>
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={handleManage}
            disabled={checkoutLoading !== null}
          >
            {checkoutLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {t('subscriptionCard.manageSubscription')}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // App is free for all client users. hide upgrade UI when no active Stripe sub
  return null;

  if (compact) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <div>
                <p className="font-semibold text-sm">{t('subscriptionCard.upgradeToPremium')}</p>
                <p className="text-xs text-muted-foreground">{t('subscriptionCard.unlimitedAiChat')}</p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => handleSubscribe('monthly')}
              disabled={checkoutLoading !== null}
            >
              {checkoutLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                t('subscriptionCard.upgrade')
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5 relative overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <CardTitle>{t('subscriptionCard.premium')}</CardTitle>
            </div>
            <Badge className="bg-primary text-primary-foreground">{t('subscriptionCard.upgrade')}</Badge>
          </div>

          {/* Billing toggle */}
          <div className="flex items-center gap-2 mt-3 p-1 bg-muted rounded-lg w-fit">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                billingCycle === 'monthly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t('subscriptionCard.monthly')}
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                billingCycle === 'annual'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t('subscriptionCard.annual')}
              <span className="ml-1 text-xs text-primary font-semibold">{PRICING.annual.savings}</span>
            </button>
          </div>

          <div className="mt-2">
            <span className="text-2xl font-bold text-foreground">
              £{billingCycle === 'monthly' ? PRICING.monthly.amount : PRICING.annual.amount}
            </span>
            <span className="text-muted-foreground">
              {billingCycle === 'monthly' ? t('subscriptionCard.perMonth') : t('subscriptionCard.perYear')}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {SUBSCRIPTION_TIERS.premium.features.map((feature) => (
            <div key={feature} className="flex items-center gap-2 text-sm">
              <Check className="w-4 h-4 text-primary flex-shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            onClick={() => handleSubscribe(billingCycle)}
            disabled={checkoutLoading !== null}
          >
            {checkoutLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {billingCycle === 'monthly' ? t('subscriptionCard.subscribeMonthly') : t('subscriptionCard.subscribeAnnually')}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
