import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AchievementBadge } from './AchievementBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { TheralinkLogo } from '@/components/TheralinkLogo';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
}

interface AchievementUnlockModalProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export function AchievementUnlockModal({ achievement, onClose }: AchievementUnlockModalProps) {
  const { t } = useTranslation('achievements');
  // Auto-close after 5 seconds
  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  return (
    <Dialog open={!!achievement} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md text-center">
        <AnimatePresence>
          {achievement && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="py-6"
            >
              {/* Celebration header */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <TheralinkLogo size="sm" className="animate-pulse" />
                <h2 className="text-xl font-bold text-foreground">{t('modal.title')}</h2>
                <TheralinkLogo size="sm" className="animate-pulse" />
              </div>

              {/* Badge */}
              <div className="flex justify-center mb-6">
                <motion.div
                  initial={{ rotate: -10, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                >
                  <div>
                    <AchievementBadge
                      name={achievement.name}
                      description={achievement.description}
                      icon={achievement.icon}
                      category={achievement.category}
                      unlocked={true}
                      size="lg"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Confetti-like decorations */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-primary/60"
                    initial={{
                      x: '50%',
                      y: '50%',
                      scale: 0,
                    }}
                    animate={{
                      x: `${Math.random() * 100}%`,
                      y: `${Math.random() * 100}%`,
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: 0.3 + i * 0.05,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </div>

              <Button onClick={onClose} variant="hero" className="mt-4">
                {t('modal.awesome')}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
