import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '@/hooks/useSubscription';
import { SUBSCRIPTION_TIERS } from '@/lib/subscription';
import { useToast } from '@/hooks/use-toast';
import { dateLanguage } from '@/lib/dateFormat';

export function SubscriptionCard() {
  const { t } = useTranslation('subscription');
  const { tier, isPremium, subscriptionEnd, loading, openCustomerPortal } = useSubscription();
  const [managing, setManaging] = useState(false);
  const { toast } = useToast();

  const handleManage = async () => {
    try {
      setManaging(true);
      await openCustomerPortal();
    } catch (error) {
      toast({
        title: t('subscriptionCard.checkoutErrorTitle'),
        description: t('subscriptionCard.manageErrorDesc'),
        variant: 'destructive',
      });
    } finally {
      setManaging(false);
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

  // Only a user with a pre-existing legacy Stripe subscription (from before
  // the app became free for all clients) ever sees this card, so they can
  // still view and cancel/manage it. There is no "subscribe" path anymore.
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
              {t('subscriptionCard.renewsOn', { date: new Date(subscriptionEnd).toLocaleDateString(dateLanguage()) })}
            </CardDescription>
          )}
        </CardHeader>
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={handleManage}
            disabled={managing}
          >
            {managing ? (
              <BrandLoader className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {t('subscriptionCard.manageSubscription')}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // App is free for all client users. hide upgrade UI when no active Stripe sub
  return null;
}
