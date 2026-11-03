import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AchievementBadge } from './AchievementBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { TheralinkMark } from '@/components/TheralinkMark';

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

  // Picked once per unlocked achievement (not on every re-render, which
  // would otherwise make the confetti jump to new target positions mid-animation).
  const confettiPositions = useMemo(
    // eslint-disable-next-line react-hooks/purity -- intentionally impure: useMemo here is exactly the fix for "impure during render" (computed once per achievement, not on every render), the rule just doesn't special-case Math.random() inside useMemo
    () => Array.from({ length: 12 }, () => ({ x: Math.random() * 100, y: Math.random() * 100 })),
    [achievement?.id],
  );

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
                <TheralinkMark className="h-6 w-6 text-primary " />
                <h2 className="text-xl font-bold text-foreground">{t('modal.title')}</h2>
                <TheralinkMark className="h-6 w-6 text-primary " />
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
                {confettiPositions.map((pos, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-primary/60"
                    initial={{
                      x: '50%',
                      y: '50%',
                      scale: 0,
                    }}
                    animate={{
                      x: `${pos.x}%`,
                      y: `${pos.y}%`,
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
