import { Lock, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PRICING } from '@/lib/subscription';
import { useNavigate } from 'react-router-dom';

interface FeatureLimitOverlayProps {
  feature: 'spiral' | 'calm_now' | 'ai_chat';
  onDismiss?: () => void;
}

const FEATURE_DESCRIPTIONS: Record<string, { title: string; benefit: string }> = {
  spiral: {
    title: 'Spiral Interruption',
    benefit: 'Unlimited crisis support when you need it most',
  },
  calm_now: {
    title: 'Calm-Now',
    benefit: 'Unlimited personalized calming techniques',
  },
  ai_chat: {
    title: 'AI Check-ins',
    benefit: 'Unlimited conversations with your AI companion',
  },
};

function getHoursUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.ceil((midnight.getTime() - now.getTime()) / (1000 * 60 * 60));
}

export function FeatureLimitOverlay({ feature, onDismiss }: FeatureLimitOverlayProps) {
  const navigate = useNavigate();
  const hoursLeft = getHoursUntilMidnight();
  const featureInfo = FEATURE_DESCRIPTIONS[feature];

  const handleUpgrade = () => {
    onDismiss?.();
    navigate('/subscription');
  };

  return (
    <div className="flex flex-col items-center justify-center py-8 px-6 text-center space-y-6">
      {/* Lock Icon */}
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl" />
        <div className="relative w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Lock className="h-8 w-8 text-primary" />
        </div>
      </div>

      {/* Message */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Daily Limit Reached</h3>
        <p className="text-sm text-muted-foreground max-w-[280px]">
          You've used your daily {featureInfo.title.toLowerCase()} allowance.
        </p>
      </div>

      {/* Reset Timer */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-full">
        <Clock className="h-4 w-4" />
        <span>Resets in {hoursLeft} hour{hoursLeft !== 1 ? 's' : ''}</span>
      </div>

      {/* Premium Benefits */}
      <div className="w-full p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20 space-y-3">
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-medium">Upgrade to Premium</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {featureInfo.benefit}
        </p>
        
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleUpgrade}
            className="flex flex-col h-auto py-2"
          >
            <span className="text-xs text-muted-foreground">Monthly</span>
            <span className="font-semibold">£{PRICING.monthly.amount}</span>
          </Button>
          <Button
            variant="hero"
            size="sm"
            onClick={handleUpgrade}
            className="flex flex-col h-auto py-2"
          >
            <span className="text-xs opacity-90">Annual</span>
            <span className="font-semibold">£{PRICING.annual.amount}/yr</span>
          </Button>
        </div>
        <p className="text-xs text-primary">{PRICING.annual.savings}</p>
      </div>

      {/* Dismiss */}
      {onDismiss && (
        <Button variant="ghost" size="sm" onClick={onDismiss} className="text-muted-foreground">
          Maybe later
        </Button>
      )}
    </div>
  );
}
