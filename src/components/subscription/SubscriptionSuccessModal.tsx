import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Check, MessageCircle, Infinity as InfinityIcon, Moon, Brain } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { TFunction } from 'i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function premiumFeatures(t: TFunction) {
  return [
    { icon: MessageCircle, text: t('subscriptionSuccessModal.features.unlimitedCoaching') },
    { icon: InfinityIcon, text: t('subscriptionSuccessModal.features.unlimitedSpiralCalmNow') },
    { icon: Brain, text: t('subscriptionSuccessModal.features.contextAware') },
    { icon: Moon, text: t('subscriptionSuccessModal.features.nightMode') },
    { icon: TheralinkMark, text: t('subscriptionSuccessModal.features.priorityAccess') },
  ];
}

import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';

export function SubscriptionSuccessModal() {
  const { t } = useTranslation('subscription');
  const [searchParams, setSearchParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  // Take its turn behind higher-priority overlays (e.g. the welcome tour)
  // instead of stacking on top of them.
  const canShow = useOverlaySlot('subscription-success', OVERLAY_PRIORITY.subscriptionSuccess, isOpen);

  const triggerConfetti = useCallback(() => {
    // Dynamic import to avoid SSR issues
    import('canvas-confetti')
      .then((confettiModule) => {
        const confetti = confettiModule.default;
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#5B9F8D', '#7AB8A8', '#4A8A7A'],
        });
      })
      .catch(() => {/* purely decorative: never surfaces to the person */});
  }, []);

  useEffect(() => {
    const subscriptionStatus = searchParams.get('subscription');
    if (subscriptionStatus === 'success') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the URL's query params, an external store, not derivable from render
      setIsOpen(true);
      triggerConfetti();
      // Clean up URL
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('subscription');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams, triggerConfetti]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleExplore = () => {
    setIsOpen(false);
    navigate('/support-chat');
  };

  return (
    <Dialog open={isOpen && canShow} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center"
            >
              <Check className="h-8 w-8 text-primary-foreground" />
            </motion.div>
            <span className="text-2xl font-bold text-foreground">
              {t('subscriptionSuccessModal.welcomeTitle')}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-center text-muted-foreground">
            {t('subscriptionSuccessModal.thankYou')}
          </p>

          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-foreground text-sm">{t('subscriptionSuccessModal.unlockedFeatures')}</h4>
            <AnimatePresence>
              {premiumFeatures(t).map((feature, i) => (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <feature.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm text-foreground">{feature.text}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-center">
            <p className="text-sm text-muted-foreground">
              {t('subscriptionSuccessModal.receiptNotice')}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={handleExplore} className="w-full">
            <MessageCircle className="mr-2 h-4 w-4" />
            {t('subscriptionSuccessModal.tryAiCoaching')}
          </Button>
          <Button variant="outline" onClick={handleClose} className="w-full">
            {t('subscriptionSuccessModal.continueToDashboard')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
