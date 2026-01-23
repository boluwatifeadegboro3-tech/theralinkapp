import { useState } from 'react';
import { Crown, Check, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useSubscription } from '@/hooks/useSubscription';
import { PRICING, SUBSCRIPTION_TIERS } from '@/lib/subscription';

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature?: string;
}

export function UpgradeModal({ open, onOpenChange, feature }: UpgradeModalProps) {
  const { createCheckout, loading } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'annual' | null>(null);

  const handleCheckout = async (priceType: 'monthly' | 'annual') => {
    setCheckoutLoading(priceType);
    try {
      await createCheckout(priceType);
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const featureMessages: Record<string, string> = {
    tracks: 'Access all guided tracks',
    circles: 'Join peer support circles',
    ai_insights: 'Get personalized AI insights',
    reports: 'Generate progress reports',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
            <Crown className="w-8 h-8 text-primary-foreground" />
          </div>
          <DialogTitle className="text-xl">Upgrade to Premium</DialogTitle>
          <DialogDescription>
            {feature && featureMessages[feature]
              ? featureMessages[feature]
              : 'Unlock all features and accelerate your mental wellness journey.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Features list */}
          <ul className="space-y-2">
            {SUBSCRIPTION_TIERS.premium.features.slice(0, 5).map((feat, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          {/* Pricing options */}
          <div className="grid gap-3 pt-4">
            {/* Monthly */}
            <Button
              onClick={() => handleCheckout('monthly')}
              disabled={checkoutLoading !== null}
              variant="outline"
              className="w-full justify-between h-auto py-3"
            >
              <span className="font-medium">Monthly</span>
              <span className="text-muted-foreground">
                £{PRICING.monthly.amount}/month
              </span>
            </Button>

            {/* Annual - Best Value */}
            <Button
              onClick={() => handleCheckout('annual')}
              disabled={checkoutLoading !== null}
              variant="hero"
              className="w-full justify-between h-auto py-3 relative"
            >
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Best Value
              </div>
              <span className="font-medium">Annual</span>
              <div className="text-right">
                <span>£{PRICING.annual.amount}/year</span>
                <span className="text-xs block text-primary-foreground/80">
                  {PRICING.annual.savings}
                </span>
              </div>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
