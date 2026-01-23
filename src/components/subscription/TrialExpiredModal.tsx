import { useState, useEffect } from 'react';
import { Lock, Crown, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useSubscription } from '@/hooks/useSubscription';
import { PRICING } from '@/lib/subscription';

const TRIAL_FLAG_KEY = 'theralink_had_trial';

export function TrialExpiredModal() {
  const { isPremium, isOnTrial, subscribed, loading, createCheckout } = useSubscription();
  const [open, setOpen] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<'monthly' | 'annual' | null>(null);

  // Set flag when user starts a trial
  useEffect(() => {
    if (isOnTrial) {
      localStorage.setItem(TRIAL_FLAG_KEY, 'true');
    }
  }, [isOnTrial]);

  // Check for expired trial
  useEffect(() => {
    if (loading || hasChecked) return;
    
    const hadTrial = localStorage.getItem(TRIAL_FLAG_KEY);
    
    // User had a trial but now has no premium access
    if (hadTrial && !isPremium && !subscribed && !isOnTrial) {
      setOpen(true);
    }
    
    setHasChecked(true);
  }, [isPremium, subscribed, isOnTrial, loading, hasChecked]);

  const handleUpgrade = async (priceType: 'monthly' | 'annual') => {
    setCheckoutLoading(priceType);
    try {
      await createCheckout(priceType);
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(null);
    }
  };

  const premiumFeatures = [
    'Unlimited AI chat support',
    'All guided therapy tracks',
    'Peer support circles',
    'Advanced insights & patterns',
    'Therapist-shareable reports',
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <DialogTitle className="text-xl">Your Free Trial Has Ended</DialogTitle>
          <DialogDescription>
            We hope you enjoyed exploring Theralink Premium! Subscribe now to continue your mental wellness journey.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="h-5 w-5 text-primary" />
              <span className="font-semibold">Premium Features</span>
            </div>
            <ul className="space-y-2">
              {premiumFeatures.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3">
            <Button 
              className="w-full" 
              onClick={() => handleUpgrade('annual')}
              disabled={checkoutLoading !== null}
            >
              {checkoutLoading === 'annual' ? 'Loading...' : (
                <>
                  Annual - £{PRICING.annual.amount}/year
                  <span className="ml-2 text-xs bg-primary-foreground/20 px-2 py-0.5 rounded">
                    Save 33%
                  </span>
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => handleUpgrade('monthly')}
              disabled={checkoutLoading !== null}
            >
              {checkoutLoading === 'monthly' ? 'Loading...' : `Monthly - £${PRICING.monthly.amount}/month`}
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            Cancel anytime. Secure payment via Stripe.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
