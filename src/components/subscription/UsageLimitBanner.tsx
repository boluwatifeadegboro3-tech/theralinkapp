import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { MessageSquare, Sparkles, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAIChatUsage } from '@/hooks/useAIChatUsage';
import { useSubscription } from '@/hooks/useSubscription';
import { cn } from '@/lib/utils';

interface UsageLimitBannerProps {
  onUpgradeClick?: () => void;
}

export function UsageLimitBanner({ onUpgradeClick }: UsageLimitBannerProps) {
  const { t } = useTranslation('subscription');
  const { usage, limit, remaining, canSend, loading } = useAIChatUsage();
  const { isPremium, createCheckout } = useSubscription();

  // Don't show for premium users or while loading
  if (isPremium || loading) return null;

  const usagePercent = limit === Infinity ? 0 : (usage / limit) * 100;
  const isNearLimit = remaining !== 'unlimited' && remaining <= 2;
  const isAtLimit = !canSend;

  if (isAtLimit) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mb-4 p-4 rounded-lg bg-destructive/10 border border-destructive/30"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
            <Lock className="w-5 h-5 text-destructive" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-foreground">{t('usageLimitBanner.dailyLimitReached')}</h4>
            <p className="text-sm text-muted-foreground mt-1">
              {t('usageLimitBanner.usedAllMessages', { limit })}
            </p>
            <Button
              size="sm"
              className="mt-3"
              onClick={() => onUpgradeClick ? onUpgradeClick() : createCheckout('monthly')}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {t('usageLimitBanner.upgradeToPremium')}
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  if (isNearLimit) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mb-4 p-3 rounded-lg bg-warning/10 border border-warning/30"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-warning" />
            <span className="text-sm font-medium">
              {t('usageLimitBanner.messagesLeft', { count: remaining as number })}
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => onUpgradeClick ? onUpgradeClick() : createCheckout('monthly')}
          >
            <Sparkles className="w-3 h-3 mr-1" />
            {t('usageLimitBanner.upgrade')}
          </Button>
        </div>
        <Progress value={usagePercent} className="mt-2 h-1.5" />
      </motion.div>
    );
  }

  return null;
}
