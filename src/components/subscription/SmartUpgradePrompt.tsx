import { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSubscription } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils';

interface SmartUpgradePromptProps {
  context: 'module_complete' | 'checkin' | 'feature_access' | 'dashboard';
  className?: string;
}

const contextMessages = {
  module_complete: {
    title: "Great progress!",
    message: "Keep your momentum going with Premium access.",
  },
  checkin: {
    title: "Your insights are growing",
    message: "Don't lose access to your progress patterns.",
  },
  feature_access: {
    title: "You're getting value from Premium",
    message: "Lock in your access before your trial ends.",
  },
  dashboard: {
    title: "Trial ending soon",
    message: "Upgrade now to keep all your Premium benefits.",
  },
};

export function SmartUpgradePrompt({ context, className }: SmartUpgradePromptProps) {
  const { isOnTrial, trialDaysRemaining, subscribed, createCheckout, loading } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Only show if on trial with <= 3 days remaining
  if (loading || !isOnTrial || trialDaysRemaining > 3 || subscribed) return null;

  const { title, message } = contextMessages[context];

  const handleUpgrade = async () => {
    setCheckoutLoading(true);
    try {
      await createCheckout('monthly');
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <Card className={cn(
      "border-primary/50 bg-gradient-to-r from-primary/5 to-primary/10 overflow-hidden",
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs text-muted-foreground">{message}</p>
            </div>
          </div>
          <Button 
            size="sm" 
            onClick={handleUpgrade}
            disabled={checkoutLoading}
            className="shrink-0"
          >
            {checkoutLoading ? 'Loading...' : (
              <>
                Upgrade
                <ArrowRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </div>
        {trialDaysRemaining <= 1 && (
          <div className="mt-3 pt-3 border-t border-primary/20">
            <p className="text-xs text-center text-primary font-medium">
              ⚡ {trialDaysRemaining === 0 ? 'Expires today' : 'Last day'} - Act now to avoid losing access
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
