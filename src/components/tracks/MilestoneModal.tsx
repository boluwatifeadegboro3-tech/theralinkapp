import { useEffect, useState } from 'react';
import { Trophy, Star, PartyPopper } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

interface MilestoneModalProps {
  milestone: 25 | 50 | 75 | 100;
  trackName: string;
  completedModules: number;
  totalModules: number;
  onClose: () => void;
}

const milestoneConfig = {
  25: {
    title: "You're building momentum!",
    subtitle: "Great start! You've completed a quarter of this track.",
    icon: Star,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
  },
  50: {
    title: "Halfway there!",
    subtitle: "You're doing the work. Keep going!",
    icon: TheralinkMark,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/30',
  },
  75: {
    title: "The finish line is in sight!",
    subtitle: "You've come so far. Almost there!",
    icon: Trophy,
    color: 'text-success',
    bgColor: 'bg-success/10',
    borderColor: 'border-success/30',
  },
  100: {
    title: "You completed this track!",
    subtitle: "Incredible achievement. Be proud of yourself.",
    icon: PartyPopper,
    color: 'text-success',
    bgColor: 'bg-success/10',
    borderColor: 'border-success/30',
  },
};

// Built on the shared Dialog primitive (same fade+zoom timing every other
// modal in the app uses) instead of a hand-rolled overlay with its own
// animation curve, which previously made this one celebratory popup feel
// inconsistent next to the rest of the app.
export function MilestoneModal({
  milestone,
  trackName,
  completedModules,
  totalModules,
  onClose,
}: MilestoneModalProps) {
  const say = useSay();
  const { read } = useReading();
  const config = milestoneConfig[milestone];
  const Icon = config.icon;

  const [confetti] = useState(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: i,
      color: ['hsl(var(--primary))', 'hsl(var(--success))', '#f59e0b', '#ec4899'][i % 4],
      x: `${(Math.random() - 0.5) * 240}%`,
      y: `${Math.random() * 220}%`,
      rotate: Math.random() * 360,
    }))
  );

  // Auto-close after 4 seconds.
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm text-center overflow-hidden">
        <AnimatePresence>
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn('relative py-2')}
          >
            {/* Confetti */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {confetti.map((particle, i) => (
                <motion.div
                  key={particle.id}
                  className="absolute w-2 h-2 rounded-full"
                  style={{ left: '50%', top: '10%', backgroundColor: particle.color }}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{
                    x: particle.x,
                    y: particle.y,
                    scale: [0, 1, 0.6],
                    opacity: [0, 1, 0],
                    rotate: particle.rotate,
                  }}
                  transition={{ duration: 1.8, delay: i * 0.03, ease: 'easeOut' }}
                />
              ))}
            </div>

            {/* Icon */}
            <div
              className={cn(
                'relative mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ring-4 ring-background',
                config.bgColor
              )}
            >
              <Icon className={cn('h-8 w-8', config.color)} />
            </div>

            {/* Milestone badge */}
            <div
              className={cn(
                'relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold mb-3',
                config.bgColor,
                config.color
              )}
            >
              {say('{{milestone}}% Complete', { milestone })}
            </div>

            {/* Text content */}
            <h2 className="relative text-xl font-bold text-foreground mb-2">{say(config.title)}</h2>
            <p className="relative text-muted-foreground mb-2">{say(config.subtitle)}</p>
            <p className="relative text-sm text-muted-foreground mb-6">
              <span className="font-medium text-foreground">{read(trackName)}</span>
              <br />
              {say('{{done}} of {{total}} modules completed', { done: completedModules, total: totalModules })}
            </p>

            <Button variant="outline" onClick={onClose} className="relative min-w-[120px]">
              {say('Continue')}
            </Button>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
