import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Heart, BookOpen, Flame, CheckCircle2, Wind } from 'lucide-react';

interface ActiveTrackInfo {
  trackName: string;
  trackId: string;
  currentModuleTitle: string;
  currentModuleIndex: number;
  totalModules: number;
  progress: number;
}

interface TodayFocusCardProps {
  todayCheckedIn: boolean;
  lastMood?: number | null;
  lastStress?: number | null;
  activeTrackInfo: ActiveTrackInfo | null;
  streak: number;
}

function getFocusContent(props: TodayFocusCardProps) {
  const { todayCheckedIn, lastMood, lastStress, activeTrackInfo, streak } = props;

  // Not checked in yet — first priority
  if (!todayCheckedIn) {
    return {
      icon: <Heart className="h-5 w-5 text-rose-400" />,
      bg: 'from-rose-500/10 to-pink-500/5',
      accent: 'bg-rose-500',
      label: 'Start here today',
      heading: 'How are you feeling?',
      subtext: 'A 30-second check-in sets the tone for your whole day.',
      cta: 'Check in now',
      route: '/check-in',
    };
  }

  // Checked in with low mood/high stress — prioritise calm
  if (todayCheckedIn && ((lastMood !== null && lastMood !== undefined && lastMood <= 4) || (lastStress !== null && lastStress !== undefined && lastStress >= 7))) {
    return {
      icon: <Wind className="h-5 w-5 text-sky-400" />,
      bg: 'from-sky-500/10 to-blue-500/5',
      accent: 'bg-sky-500',
      label: 'Feeling heavy today',
      heading: 'Try a 2-minute reset',
      subtext: 'A short breathing exercise can shift how the rest of the day feels.',
      cta: 'Open Emergency Calm',
      route: '/emergency-calm',
    };
  }

  // Active track — continue progress
  if (activeTrackInfo) {
    return {
      icon: <BookOpen className="h-5 w-5 text-violet-400" />,
      bg: 'from-violet-500/10 to-purple-500/5',
      accent: 'bg-violet-500',
      label: `${activeTrackInfo.trackName}`,
      heading: `Continue Module ${activeTrackInfo.currentModuleIndex}`,
      subtext: activeTrackInfo.currentModuleTitle,
      cta: `Continue — ${activeTrackInfo.progress}% done`,
      route: `/tracks/${activeTrackInfo.trackId}`,
    };
  }

  // Streak milestone
  if (streak >= 3) {
    return {
      icon: <Flame className="h-5 w-5 text-orange-400" />,
      bg: 'from-orange-500/10 to-amber-500/5',
      accent: 'bg-orange-500',
      label: `${streak}-day streak 🔥`,
      heading: 'You\'re on a roll',
      subtext: 'Explore a new skill or write a short reflection to keep the momentum.',
      cta: 'Browse skills',
      route: '/skill-library',
    };
  }

  // Everything done / good state
  return {
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
    bg: 'from-emerald-500/10 to-teal-500/5',
    accent: 'bg-emerald-500',
    label: 'All caught up',
    heading: 'You\'re doing great',
    subtext: 'Explore a guided track or connect with peers when you\'re ready.',
    cta: 'Explore tracks',
    route: '/tracks',
  };
}

export const TodayFocusCard = memo(function TodayFocusCard(props: TodayFocusCardProps) {
  const navigate = useNavigate();
  const focus = getFocusContent(props);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mb-6"
    >
      <Card className={`bg-gradient-to-br ${focus.bg} border-border/50 overflow-hidden`}>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-background/60 p-2.5 shrink-0 mt-0.5">
              {focus.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">
                {focus.label}
              </p>
              <h2 className="text-lg font-bold text-foreground leading-snug mb-1">
                {focus.heading}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                {focus.subtext}
              </p>
              <Button
                size="sm"
                className="gap-1.5 text-sm h-8"
                onClick={() => navigate(focus.route)}
              >
                {focus.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
