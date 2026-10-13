import { memo, forwardRef } from 'react';
import { Footprints, Flame, Trophy, BookOpen, Compass, Award, Users, Star, Sunrise, Moon, CalendarCheck } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  footprints: Footprints,
  flame: Flame,
  trophy: Trophy,
  'book-open': BookOpen,
  compass: Compass,
  award: Award,
  users: Users,
  sparkles: TheralinkMark,
  star: Star,
  sunrise: Sunrise,
  moon: Moon,
  'calendar-check': CalendarCheck,
};

interface AchievementBadgeProps {
  name: string;
  description: string;
  icon: string;
  category: string;
  unlocked: boolean;
  unlockedAt?: string;
  size?: 'sm' | 'md' | 'lg';
}

const categoryColors: Record<string, string> = {
  progress: 'from-primary to-primary/60',
  consistency: 'from-success to-success/60',
  community: 'from-secondary to-secondary/60',
  exploration: 'from-warning to-warning/60',
};

export const AchievementBadge = memo(forwardRef<HTMLDivElement, AchievementBadgeProps>(function AchievementBadge({
  name,
  description,
  icon,
  category,
  unlocked,
  unlockedAt,
  size = 'md',
}, ref) {
  const Icon = iconMap[icon] || Star;

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
  };

  const iconSizes = {
    sm: 'h-5 w-5',
    md: 'h-7 w-7',
    lg: 'h-9 w-9',
  };

  return (
    <div ref={ref} className="flex flex-col items-center text-center gap-2">
      <div
        className={cn(
          'rounded-full flex items-center justify-center transition-all',
          sizeClasses[size],
          unlocked
            ? `bg-gradient-to-br ${categoryColors[category] || categoryColors.progress} shadow-lg`
            : 'bg-muted border-2 border-dashed border-muted-foreground/30'
        )}
      >
        <Icon
          className={cn(
            iconSizes[size],
            unlocked ? 'text-cream' : 'text-muted-foreground/50'
          )}
        />
      </div>
      <div>
        <p
          className={cn(
            'text-sm font-medium',
            unlocked ? 'text-foreground' : 'text-muted-foreground'
          )}
        >
          {name}
        </p>
        {size !== 'sm' && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}));
