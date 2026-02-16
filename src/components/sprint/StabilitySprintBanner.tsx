import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SprintProgress } from './SprintProgress';
import { useStabilitySprint, SPRINT_DAYS } from '@/hooks/useStabilitySprint';
import { useSubscription } from '@/hooks/useSubscription';
import { motion } from 'framer-motion';

export function StabilitySprintBanner() {
  const navigate = useNavigate();
  const { sprintStarted, sprintCompleted, completedDayNumbers, currentDay, isLoading, startSprint } = useStabilitySprint();
  const { isPremium } = useSubscription();

  if (isLoading || sprintCompleted) return null;

  const todayInfo = SPRINT_DAYS[Math.min(currentDay - 1, SPRINT_DAYS.length - 1)];
  const needsPremium = sprintStarted && currentDay > 1 && !isPremium;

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
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 rounded-full bg-primary/15">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground text-lg leading-tight">
                {needsPremium ? `Upgrade to unlock Day ${currentDay}` : sprintStarted ? `Day ${currentDay} of 7` : 'Start your 7-Day Reset'}
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {needsPremium ? 'Continue your reset with Premium' : sprintStarted ? todayInfo.title : 'Build your foundation — 3–5 minutes each day'}
              </p>
            </div>
          </div>

          {sprintStarted && (
            <div className="mb-4">
              <SprintProgress completedDays={completedDayNumbers} currentDay={currentDay} />
            </div>
          )}

          <Button onClick={handleStart} className="w-full gap-2" size="lg" variant={needsPremium ? 'hero' : 'default'}>
            {needsPremium ? (
              <><Lock className="h-4 w-4" /> Upgrade to Continue</>
            ) : (
              <>{sprintStarted ? 'Continue Today' : 'Begin Day 1'} <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
