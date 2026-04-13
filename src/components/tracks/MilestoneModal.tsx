import { useEffect, useState } from 'react';
import { Trophy, Star, Sparkles, PartyPopper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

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
    icon: Sparkles,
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

export function MilestoneModal({
  milestone,
  trackName,
  completedModules,
  totalModules,
  onClose,
}: MilestoneModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);
  
  const config = milestoneConfig[milestone];
  const Icon = config.icon;

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setIsVisible(true));
    
    // Generate confetti particles
    const particles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 2,
    }));
    setConfetti(particles);

    // Auto-close after 4 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 4000);

  const { t } = useTranslation('tracks');

    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div 
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm transition-opacity duration-300',
        isVisible ? 'opacity-100' : 'opacity-0'
      )}
      onClick={handleClose}
    >
      {/* Confetti */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {confetti.map((particle) => (
          <div
            key={particle.id}
            className="absolute top-0 w-2 h-2 rounded-full animate-[confetti-fall_linear_forwards]"
            style={{
              left: `${particle.left}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
              backgroundColor: ['hsl(var(--primary))', 'hsl(var(--success))', '#f59e0b', '#ec4899'][particle.id % 4],
            }}
          />
        ))}
      </div>

      {/* Modal content */}
      <div 
        className={cn(
          'relative max-w-sm w-full p-8 rounded-2xl border-2 text-center transition-all duration-300',
          config.bgColor,
          config.borderColor,
          isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className={cn(
          'mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4',
          config.bgColor,
          'ring-4 ring-background'
        )}>
          <Icon className={cn('h-8 w-8', config.color)} />
        </div>

        {/* Milestone badge */}
        <div className={cn(
          'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold mb-3',
          config.bgColor,
          config.color
        )}>
          {milestone}% Complete
        </div>

        {/* Text content */}
        <h2 className="text-xl font-bold text-foreground mb-2">{config.title}</h2>
        <p className="text-muted-foreground mb-2">{config.subtitle}</p>
        <p className="text-sm text-muted-foreground mb-6">
          <span className="font-medium text-foreground">{trackName}</span>
          <br />
          {completedModules} of {totalModules} modules completed
        </p>

        <Button 
          variant="outline" 
          onClick={handleClose}
          className="min-w-[120px]"
        >
          Continue
        </Button>
      </div>

      {/* CSS for confetti animation */}
      <style>{`
        @keyframes confetti-fall {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
