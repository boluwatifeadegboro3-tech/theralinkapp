import { memo } from 'react';
import { 
  Heart, 
  Sparkles, 
  BookOpen, 
  Lightbulb, 
  Users, 
  MessageCircle, 
  Bot, 
  TrendingUp, 
  BarChart3,
  Trophy,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type IllustrationType = 
  | 'check-in' 
  | 'tracks' 
  | 'circles' 
  | 'ai-support' 
  | 'trends' 
  | 'achievements';

interface DashboardIllustrationProps {
  type: IllustrationType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  variant?: 'primary' | 'success' | 'muted';
}

const sizeMap = {
  sm: { container: 'w-24 h-28', icon: 24, secondary: 14 },
  md: { container: 'w-32 h-36', icon: 32, secondary: 18 },
  lg: { container: 'w-40 h-44', icon: 40, secondary: 22 },
};

const variantClasses = {
  primary: {
    bg: 'bg-gradient-to-b from-primary/15 to-primary/5',
    border: 'border-primary/15',
    iconPrimary: 'text-primary',
    iconSecondary: 'text-primary/60',
  },
  success: {
    bg: 'bg-gradient-to-b from-success/15 to-success/5',
    border: 'border-success/15',
    iconPrimary: 'text-success',
    iconSecondary: 'text-success/60',
  },
  muted: {
    bg: 'bg-gradient-to-b from-muted-foreground/10 to-muted-foreground/5',
    border: 'border-muted-foreground/10',
    iconPrimary: 'text-muted-foreground',
    iconSecondary: 'text-muted-foreground/60',
  },
};

export const DashboardIllustration = memo(function DashboardIllustration({ 
  type, 
  size = 'md',
  className,
  variant = 'primary'
}: DashboardIllustrationProps) {
  const sizes = sizeMap[size];
  const colors = variantClasses[variant];

  const renderIcons = () => {
    switch (type) {
      case 'check-in':
        return (
          <>
            <Heart 
              size={sizes.icon} 
              className={cn(colors.iconPrimary, 'fill-current opacity-90')} 
            />
            <Sparkles 
              size={sizes.secondary} 
              className={cn(colors.iconSecondary, 'absolute top-4 right-4')} 
            />
            <Sparkles 
              size={sizes.secondary - 4} 
              className={cn(colors.iconSecondary, 'absolute bottom-6 left-4')} 
            />
          </>
        );
      
      case 'tracks':
        return (
          <>
            <BookOpen 
              size={sizes.icon} 
              className={colors.iconPrimary} 
            />
            <Lightbulb 
              size={sizes.secondary} 
              className={cn(colors.iconSecondary, 'absolute top-4 right-3 fill-current opacity-70')} 
            />
          </>
        );
      
      case 'circles':
        return (
          <div className="relative">
            <div className="flex items-end justify-center gap-1">
              <Users 
                size={sizes.icon - 4} 
                className={cn(colors.iconPrimary, '-mr-2')} 
              />
              <Users 
                size={sizes.icon - 8} 
                className={cn(colors.iconSecondary, 'opacity-70')} 
              />
            </div>
            <MessageCircle 
              size={sizes.secondary} 
              className={cn(colors.iconSecondary, 'absolute -top-2 right-0 fill-current opacity-60')} 
            />
          </div>
        );
      
      case 'ai-support':
        return (
          <>
            <Bot 
              size={sizes.icon} 
              className={colors.iconPrimary} 
            />
            <Sparkles 
              size={sizes.secondary} 
              className={cn(colors.iconSecondary, 'absolute top-3 right-3 animate-pulse')} 
            />
            <div className="absolute bottom-5 left-3 flex gap-0.5">
              <div className={cn('w-1.5 h-1.5 rounded-full', colors.iconSecondary.replace('text-', 'bg-'))} />
              <div className={cn('w-1.5 h-1.5 rounded-full opacity-70', colors.iconSecondary.replace('text-', 'bg-'))} />
              <div className={cn('w-1.5 h-1.5 rounded-full opacity-40', colors.iconSecondary.replace('text-', 'bg-'))} />
            </div>
          </>
        );
      
      case 'trends':
        return (
          <>
            <TrendingUp 
              size={sizes.icon} 
              className={colors.iconPrimary} 
            />
            <BarChart3 
              size={sizes.secondary} 
              className={cn(colors.iconSecondary, 'absolute bottom-5 right-4')} 
            />
          </>
        );
      
      case 'achievements':
        return (
          <>
            <Trophy 
              size={sizes.icon} 
              className={cn(colors.iconPrimary, 'fill-current opacity-90')} 
            />
            <Star 
              size={sizes.secondary - 2} 
              className={cn(colors.iconSecondary, 'absolute top-3 right-3 fill-current')} 
            />
            <Star 
              size={sizes.secondary - 4} 
              className={cn(colors.iconSecondary, 'absolute top-5 left-4 fill-current opacity-70')} 
            />
          </>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={cn('relative mx-auto', sizes.container, className)}>
      {/* Arch background */}
      <div 
        className={cn(
          'absolute inset-0 rounded-t-full rounded-b-3xl',
          colors.bg,
          'border',
          colors.border,
          'shadow-sm'
        )} 
      />
      
      {/* Icon composition */}
      <div className="relative flex items-center justify-center h-full pt-2">
        {renderIcons()}
      </div>
    </div>
  );
});
