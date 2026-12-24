import { useReading } from '@/hooks/useReading';
import { memo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Wind, Eye, Brain, ArrowLeftRight, Heart, MessageSquare, Clock, Zap, User, Cloud, Droplets, Waves, Calendar, Target, Sun, Users, Compass, Shield, Footprints, Ear, Anchor, Repeat, Activity, Gauge, Hash, HandHeart, Mountain, MessageCircle, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Skill } from '@/hooks/useSkillPractice';
import { SkillMasteryBadge } from './SkillMasteryBadge';
import { skillWhenToUse } from '@/lib/toolkitGuidance';
import { useSay } from '@/i18n/plain';

const iconMap: Record<string, React.ElementType> = {
  Wind, Eye, Brain, ArrowLeftRight, Heart, MessageSquare,
  Clock, Zap, User, Cloud, Droplets, Waves, Calendar,
  Target, Sun, Users, Compass, Shield, Footprints, Ear, Gift, Anchor, Repeat, Activity, Gauge, Hash, HandHeart, Mountain, MessageCircle
};

/** Icons for skills that have none stored, so no skill falls back to a plain heart. */
const NAME_ICONS: Record<string, string> = {
  'Paced Breathing with Activity': 'Activity', 'Routine Anchoring': 'Anchor', 'Alternate Nostril Breathing': 'Repeat',
  'Breath Counting Meditation': 'Hash', 'Cognitive Defusion': 'Cloud', 'Values Clarification': 'Compass',
  'Distress Tolerance: ACCEPTS': 'Shield', 'Emotional Scaling': 'Gauge', 'Loving-Kindness Meditation': 'HandHeart',
  'Mindful Walking': 'Footprints', 'Safe Place Visualization': 'Mountain', 'Active Listening': 'Ear',
  'Assertive "I" Statements': 'MessageCircle', 'Boundary Setting': 'Shield', 'GIVE Skills': 'Gift',
};
export function skillIconName(skill: { name: string; icon: string | null }) {
  return (skill.icon && iconMap[skill.icon] ? skill.icon : NAME_ICONS[skill.name]) || 'Heart';
}

const categoryColors: Record<string, string> = {
  breathing: 'bg-sky-500/10 text-sky-600 border-sky-500/20',
  grounding: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  cognitive: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  behavioral: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  emotional: 'bg-pink-500/10 text-pink-600 border-pink-500/20',
  social: 'bg-blue-500/10 text-blue-600 border-blue-500/20'
};

const difficultyColors: Record<string, string> = {
  beginner: 'bg-green-500/10 text-green-600',
  intermediate: 'bg-yellow-500/10 text-yellow-600',
  advanced: 'bg-red-500/10 text-red-600'
};

interface SkillCardProps {
  skill: Skill;
  practiceCount?: number;
  confidence?: number | null;
  onPractice: (skill: Skill) => void;
  compact?: boolean;
}

export const SkillCard = memo(function SkillCard({ 
  skill, 
  practiceCount = 0, 
  confidence,
  onPractice,
  compact = false 
}: SkillCardProps) {
  const { read } = useReading();
  const say = useSay();
  const { t } = useTranslation('skills');
  const whenToUse = say(skillWhenToUse(skill.name) ?? '');
  const IconComponent = iconMap[skillIconName(skill)] || Heart;

  if (compact) {
    return (
      <motion.article
        whileHover={{ scale: 1.02 }}
        className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
        onClick={() => onPractice(skill)}
        role="button"
        tabIndex={0}
        aria-label={`${t('card.practice')} ${read(skill.name)}, ${skill.duration_minutes} ${t('card.duration', { minutes: '' }).trim()}, ${t(`categories.${skill.category}`)}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPractice(skill);
          }
        }}
      >
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          categoryColors[skill.category]
        )} aria-hidden="true">
          <IconComponent className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{read(skill.name)}</p>
          <p className="text-xs text-muted-foreground">{t('card.duration', { minutes: skill.duration_minutes })}</p>
        </div>
        <Button size="sm" variant="ghost" className="text-xs" tabIndex={-1} aria-hidden="true">
          {t('card.practice')}
        </Button>
      </motion.article>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -2 }}
      className="flex flex-col p-5 rounded-2xl border border-border bg-card"
      aria-labelledby={`skill-${skill.id}-name`}
    >
      <div className="flex items-start gap-4 mb-3">
        <div className={cn(
          "relative w-12 h-12 rounded-full flex items-center justify-center shrink-0",
          categoryColors[skill.category]
        )} aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-current opacity-15 animate-[toolkit-pulse_4s_ease-in-out_infinite] motion-reduce:animate-none" />
          <IconComponent className="relative w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">
            {say('Skill')}
          </span>
          <div className="flex items-center gap-2 mt-1.5 mb-1.5">
            <h3 id={`skill-${skill.id}-name`} className="font-semibold text-sm">{read(skill.name)}</h3>
            <SkillMasteryBadge practiceCount={practiceCount} />
          </div>
          <div className="flex flex-wrap gap-1.5" aria-label={`${t(`categories.${skill.category}`)}, ${t('card.duration', { minutes: skill.duration_minutes })}`}>
            <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", categoryColors[skill.category])}>
              {t(`categories.${skill.category}`)}
            </Badge>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground">
              {t('card.duration', { minutes: skill.duration_minutes })}
            </Badge>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        {read(skill.description)}
      </p>
      {whenToUse && (
        <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-foreground">
          <span className="font-semibold">{say('Use it when:')} </span>{whenToUse}
        </p>
      )}
      <div className="mb-4" />

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-border">
        <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-live="polite">
          {practiceCount > 0 && (
            <span>{t('card.practiced', { count: practiceCount })}</span>
          )}
          {confidence && (
            <span className="flex items-center gap-1">
              {t('card.confidence', { level: confidence })}
            </span>
          )}
        </div>
        <Button 
          size="sm" 
          onClick={() => onPractice(skill)}
          className="text-xs"
          aria-label={`${t('card.practice')} ${read(skill.name)}`}
        >
          {t('card.practice')}
        </Button>
      </div>
    </motion.article>
  );
});