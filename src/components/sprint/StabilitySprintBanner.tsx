import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Lock, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SprintProgress } from './SprintProgress';
import { useStabilitySprint, SPRINT_DAYS } from '@/hooks/useStabilitySprint';
import { useSubscription } from '@/hooks/useSubscription';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

function getMotivationalText(started: boolean, currentDay: number) {
  if (!started) return 'Most people feel a difference by Day 3';
  if (currentDay <= 3) return "You're building momentum 💪";
  if (currentDay <= 6) return 'Over halfway there! 🔥';
  return "Final day — let's celebrate 🎉";
}

export function StabilitySprintBanner() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { sprintStarted, sprintCompleted, completedDayNumbers, currentDay, isLoading, startSprint, canUnlockNextDay } = useStabilitySprint();
  const { isPremium } = useSubscription();

  if (isLoading || sprintCompleted) return null;

  const todayInfo = SPRINT_DAYS[Math.min(currentDay - 1, SPRINT_DAYS.length - 1)];
  const needsPremium = sprintStarted && currentDay > 1 && !isPremium;
  const waitingForNextDay = sprintStarted && !canUnlockNextDay && completedDayNumbers.has(currentDay);

  const handleStart = async () => {
    if (!sprintStarted) {
      await startSprint.mutateAsync();
    }
    navigate('/sprint');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="p-2 rounded-full bg-primary/15">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-foreground text-lg leading-tight">
                  {needsPremium ? `Upgrade to unlock Day ${currentDay}` : sprintStarted ? `Day ${currentDay} of 7` : 'Start your 7-Day Reset'}
                </h3>
                <Badge variant="secondary" className="gap-1 text-xs">
                  <Clock className="h-3 w-3" /> 3-5 min
                </Badge>
              </div>
              <p className="text-sm text-foreground font-medium mt-1">
                {needsPremium ? 'Continue your reset with Premium' : sprintStarted ? todayInfo.title : 'Build your foundation — one day at a time'}
              </p>
              {sprintStarted && (
                <p className="text-xs text-muted-foreground mt-0.5">{todayInfo.subtitle}</p>
              )}
            </div>
          </div>

          {/* Progress dots — always shown */}
          <div className="mb-3">
            <SprintProgress completedDays={completedDayNumbers} currentDay={sprintStarted ? currentDay : 0} />
          </div>

          {/* Motivational micro-copy */}
          <p className="text-xs text-muted-foreground mb-3 text-center italic">
            {waitingForNextDay
              ? `Come back tomorrow for Day ${currentDay + 1}`
              : getMotivationalText(sprintStarted, currentDay)}
          </p>

          <Button
            onClick={handleStart}
            className="w-full gap-2"
            size="lg"
            variant={needsPremium ? 'hero' : 'default'}
            disabled={waitingForNextDay}
          >
            {needsPremium ? (
              <><Lock className="h-4 w-4" /> Upgrade to Continue</>
            ) : waitingForNextDay ? (
              <>Day {currentDay} Complete ✓</>
            ) : (
              <>{sprintStarted ? 'Continue Today' : 'Begin Day 1'} <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
