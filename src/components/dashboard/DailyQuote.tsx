import { useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Heart, Leaf, Lightbulb, Quote, Sprout, Star, Sun, Waves, type LucideIcon } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Card, CardContent } from '@/components/ui/card';
import { FeatureInfo } from '@/components/ui/feature-info';
import { getPersonalizedQuote, QuoteCategory } from '@/data/quotes';
import { useAuth } from '@/lib/auth';
import { riseIn } from '@/lib/motion';

const CATEGORY_COLORS: Record<QuoteCategory, string> = {
  anxiety: 'from-blue-500/10 to-cyan-500/10',
  low_mood: 'from-amber-500/10 to-orange-500/10',
  burnout: 'from-green-500/10 to-emerald-500/10',
  relationships: 'from-pink-500/10 to-rose-500/10',
  self_worth: 'from-purple-500/10 to-violet-500/10',
  clarity: 'from-indigo-500/10 to-blue-500/10',
  general: 'from-primary/10 to-accent/10',
};

const CATEGORY_ICONS: Record<QuoteCategory, LucideIcon> = {
  anxiety: Waves,
  low_mood: Sun,
  burnout: Leaf,
  relationships: Heart,
  self_worth: Sprout,
  clarity: Lightbulb,
  general: Star,
};

export function DailyQuote() {
  const { t } = useTranslation('dashboard');
  const { profile } = useAuth();
  
  const { quote, category } = useMemo(() => {
    // Use onboarding_goals which contains the user's selected goals
    const goals = profile?.onboarding_goals || [];
    return getPersonalizedQuote(t, goals);
  }, [profile?.onboarding_goals, t]);
  
  const gradientClass = CATEGORY_COLORS[category];
  const CategoryIcon = CATEGORY_ICONS[category];

  // Mark quote as read after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      const today = new Date().toISOString().split('T')[0];
      localStorage.setItem(`quote_read_${today}`, 'true');
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
    >
      <Card className={`relative overflow-hidden border-none shadow-sm bg-gradient-to-br ${gradientClass}`}>
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-10 h-10 rounded-full bg-background/60 flex items-center justify-center">
              <CategoryIcon className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <TheralinkLogo size="xs" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {t('dailyQuote.dailyInspiration')}
                </span>
                <FeatureInfo info={t('featureInfo.dailyQuote')} />
              </div>
              <blockquote className="relative">
                <Quote className="absolute -left-1 -top-1 w-4 h-4 text-muted-foreground/30" />
                <p className="text-foreground font-medium leading-relaxed pl-4 pr-2">
                  {quote.text}
                </p>
              </blockquote>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
