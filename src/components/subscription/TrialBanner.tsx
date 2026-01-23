import { useState } from 'react';
import { Clock, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubscription } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils';

export function TrialBanner() {
  const { isOnTrial, trialDaysRemaining, subscribed, createCheckout, loading } = useSubscription();
  const [dismissed, setDismissed] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Don't show if not on trial, already subscribed, or dismissed (for info level only)
  if (loading || !isOnTrial || subscribed) return null;
  
  const urgency = trialDaysRemaining <= 1 ? 'critical' 
                : trialDaysRemaining <= 3 ? 'warning' 
                : 'info';

  // Allow dismissing only for info level (5+ days remaining)
  if (dismissed && urgency === 'info') return null;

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

  const getMessage = () => {
    if (trialDaysRemaining === 0) return "Your trial expires today!";
    if (trialDaysRemaining === 1) return "Last day of your free trial!";
    if (trialDaysRemaining <= 3) return `Only ${trialDaysRemaining} days left in your trial`;
    return `${trialDaysRemaining} days of free Premium access remaining`;
  };

  const getIcon = () => {
    if (urgency === 'critical') return <Clock className="h-4 w-4 animate-pulse" />;
    if (urgency === 'warning') return <Clock className="h-4 w-4" />;
    return <Sparkles className="h-4 w-4" />;
  };

  return (
    <div className={cn(
      "flex items-center justify-between px-4 py-3 text-sm border-b",
      urgency === 'critical' && "bg-destructive/10 border-destructive/30 text-destructive",
      urgency === 'warning' && "bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-400",
      urgency === 'info' && "bg-primary/10 border-primary/30 text-primary"
    )}>
      <div className="flex items-center gap-2">
        {getIcon()}
        <span className="font-medium">{getMessage()}</span>
      </div>
      <div className="flex items-center gap-2">
        <Button 
          size="sm" 
          variant={urgency === 'critical' ? 'destructive' : urgency === 'warning' ? 'default' : 'outline'}
          onClick={handleUpgrade}
          disabled={checkoutLoading}
        >
          {checkoutLoading ? 'Loading...' : 'Upgrade Now'}
        </Button>
        {urgency === 'info' && (
          <button 
            onClick={() => setDismissed(true)}
            className="p-1 hover:bg-primary/20 rounded"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
