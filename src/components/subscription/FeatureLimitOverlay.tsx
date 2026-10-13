import { useTranslation } from 'react-i18next';
import { Lock, Clock } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { PRICING } from '@/lib/subscription';
import { useNavigate } from 'react-router-dom';
import type { TFunction } from 'i18next';

interface FeatureLimitOverlayProps {
  feature: 'spiral' | 'calm_now' | 'ai_chat';
  onDismiss?: () => void;
}

function featureDescriptions(t: TFunction): Record<string, { title: string; benefit: string }> {
  return {
    spiral: {
      title: t('featureLimitOverlay.features.spiral.title'),
      benefit: t('featureLimitOverlay.features.spiral.benefit'),
    },
    calm_now: {
      title: t('featureLimitOverlay.features.calmNow.title'),
      benefit: t('featureLimitOverlay.features.calmNow.benefit'),
    },
    ai_chat: {
      title: t('featureLimitOverlay.features.aiChat.title'),
      benefit: t('featureLimitOverlay.features.aiChat.benefit'),
    },
  };
}

function getHoursUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.ceil((midnight.getTime() - now.getTime()) / (1000 * 60 * 60));
}

export function FeatureLimitOverlay({ feature, onDismiss }: FeatureLimitOverlayProps) {
  const { t } = useTranslation('subscription');
  const navigate = useNavigate();
  const hoursLeft = getHoursUntilMidnight();
  const featureInfo = featureDescriptions(t)[feature];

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
        <h3 className="text-lg font-semibold">{t('featureLimitOverlay.dailyLimitReached')}</h3>
        <p className="text-sm text-muted-foreground max-w-[280px]">
          {t('featureLimitOverlay.usedAllowance', { feature: featureInfo.title.toLowerCase() })}
        </p>
      </div>

      {/* Reset Timer */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-full">
        <Clock className="h-4 w-4" />
        <span>{t('featureLimitOverlay.resetsIn', { count: hoursLeft })}</span>
      </div>

      {/* Premium Benefits */}
      <div className="w-full p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20 space-y-3">
        <div className="flex items-center justify-center gap-2">
          <TheralinkMark className="h-4 w-4 text-primary" />
          <span className="font-medium">{t('featureLimitOverlay.upgradeToPremium')}</span>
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
            <span className="text-xs text-muted-foreground">{t('featureLimitOverlay.monthly')}</span>
            <span className="font-semibold">£{PRICING.monthly.amount}</span>
          </Button>
          <Button
            variant="hero"
            size="sm"
            onClick={handleUpgrade}
            className="flex flex-col h-auto py-2"
          >
            <span className="text-xs opacity-90">{t('featureLimitOverlay.annual')}</span>
            <span className="font-semibold">£{PRICING.annual.amount}{t('featureLimitOverlay.perYear')}</span>
          </Button>
        </div>
        <p className="text-xs text-primary">{PRICING.annual.savings}</p>
      </div>

      {/* Dismiss */}
      {onDismiss && (
        <Button variant="ghost" size="sm" onClick={onDismiss} className="text-muted-foreground">
          {t('featureLimitOverlay.maybeLater')}
        </Button>
      )}
    </div>
  );
}
