import { useState, useEffect } from 'react';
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
  const { tier, isPremium, subscriptionEnd, loading, createCheckout, openCustomerPortal } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'annual' | null>(null);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const { toast } = useToast();

  // Timeout fallback to prevent infinite loading
  useEffect(() => {
    if (loading) {
      const timeout = setTimeout(() => {
        setLoadingTimeout(true);
      }, 5000);
      return () => clearTimeout(timeout);
    } else {
      setLoadingTimeout(false);
    }
  }, [loading]);

  const handleSubscribe = async (priceType: 'monthly' | 'annual') => {
    try {
      setCheckoutLoading(priceType);
      await createCheckout(priceType);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to start checkout. Please try again.',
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
        title: 'Error',
        description: 'Failed to open subscription management.',
        variant: 'destructive',
      });
    } finally {
      setCheckoutLoading(null);
    }
  };

  // Show loading only if not timed out
  if (loading && !loadingTimeout) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-2/3 mt-2" />
        </CardHeader>
      </Card>
    );
  }

  // If user is premium, show status card
  if (isPremium) {
    return (
      <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Premium Active</CardTitle>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              {SUBSCRIPTION_TIERS[tier].name}
            </Badge>
          </div>
          {subscriptionEnd && (
            <CardDescription>
              Renews on {new Date(subscriptionEnd).toLocaleDateString()}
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
            Manage Subscription
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Show upgrade options for free users
  if (compact) {
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <div>
                <p className="font-semibold text-sm">Upgrade to Premium</p>
                <p className="text-xs text-muted-foreground">Unlimited AI chat & more</p>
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
                'Upgrade'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Monthly Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <CardTitle>Monthly</CardTitle>
            </div>
            <CardDescription>
              <span className="text-2xl font-bold text-foreground">£{PRICING.monthly.amount}</span>
              <span className="text-muted-foreground">/month</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {SUBSCRIPTION_TIERS.premium.features.slice(0, 5).map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => handleSubscribe('monthly')}
              disabled={checkoutLoading !== null}
            >
              {checkoutLoading === 'monthly' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Subscribe Monthly
            </Button>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Annual Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="h-full border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5 relative overflow-hidden">
          <div className="absolute top-3 right-3">
            <Badge className="bg-primary text-primary-foreground">
              Best Value
            </Badge>
          </div>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <CardTitle>Annual</CardTitle>
            </div>
            <CardDescription>
              <span className="text-2xl font-bold text-foreground">£{PRICING.annual.amount}</span>
              <span className="text-muted-foreground">/year</span>
              <Badge variant="outline" className="ml-2 text-xs bg-primary/10 text-primary border-primary/30">
                {PRICING.annual.savings}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {SUBSCRIPTION_TIERS.premium_annual.features.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              onClick={() => handleSubscribe('annual')}
              disabled={checkoutLoading !== null}
            >
              {checkoutLoading === 'annual' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Subscribe Annually
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
