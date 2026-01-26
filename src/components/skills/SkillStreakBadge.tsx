import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Flame, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Streak } from '@/hooks/useSkillPractice';

interface SkillStreakBadgeProps {
  streak: Streak | null;
  size?: 'sm' | 'md' | 'lg';
}

export function SkillStreakBadge({ streak, size = 'md' }: SkillStreakBadgeProps) {
  const { t } = useTranslation('skills');

  if (!streak || streak.current_streak === 0) {
    return (
      <div className={cn(
        "flex items-center gap-1 text-muted-foreground",
        size === 'sm' && "text-xs",
        size === 'md' && "text-sm",
        size === 'lg' && "text-base"
      )}>
        <Flame className={cn(
          size === 'sm' && "w-3 h-3",
          size === 'md' && "w-4 h-4",
          size === 'lg' && "w-5 h-5"
        )} />
        <span>{t('streak.startStreak')}</span>
      </div>
    );
  }

  const isMilestone = [7, 14, 30, 60, 100].includes(streak.current_streak);

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "flex items-center gap-2 rounded-full px-3 py-1",
        isMilestone 
          ? "bg-gradient-to-r from-orange-500 to-yellow-500 text-white" 
          : "bg-orange-500/10 text-orange-600",
        size === 'sm' && "text-xs px-2",
        size === 'lg' && "text-base px-4 py-1.5"
      )}
    >
      <motion.div
        animate={isMilestone ? {
          scale: [1, 1.2, 1],
          rotate: [0, 5, -5, 0]
        } : {}}
        transition={{ duration: 0.5, repeat: isMilestone ? Infinity : 0, repeatDelay: 2 }}
      >
        <Flame className={cn(
          "fill-current",
          size === 'sm' && "w-3 h-3",
          size === 'md' && "w-4 h-4",
          size === 'lg' && "w-5 h-5"
        )} />
      </motion.div>
      
      <span className="font-semibold">{streak.current_streak}</span>
      <span className={cn(
        size === 'sm' && "hidden",
        "font-medium"
      )}>
        {streak.current_streak !== 1 ? t('streak.days') : t('streak.day')}
      </span>

      {streak.current_streak === streak.longest_streak && streak.current_streak > 1 && (
        <Trophy className={cn(
          "text-yellow-500",
          size === 'sm' && "w-3 h-3",
          size === 'md' && "w-4 h-4",
          size === 'lg' && "w-5 h-5"
        )} />
      )}
    </motion.div>
  );
}