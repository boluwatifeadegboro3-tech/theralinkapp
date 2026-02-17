import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SprintProgress } from '@/components/sprint/SprintProgress';
import { SprintDayContent } from '@/components/sprint/SprintDayContent';
import { useStabilitySprint, SPRINT_DAYS } from '@/hooks/useStabilitySprint';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

export default function StabilitySprint() {
  usePageMeta({ title: '7-Day Stability Sprint', description: 'Build your mental health foundation in 7 days' });
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    completedDayNumbers,
    currentDay,
    sprintStarted,
    sprintCompleted,
    isLoading,
    startSprint,
    completeDay,
    canUnlockNextDay,
  } = useStabilitySprint();
  const { isPremium, loading: subLoading } = useSubscription();

  const needsPremium = currentDay > 1 && !isPremium && !subLoading;

  if (isLoading || subLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Sprint completed celebration
  if (sprintCompleted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Button>
        </header>
        <main className="container mx-auto px-4 py-8 max-w-lg">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Card className="text-center">
              <CardContent className="p-8 space-y-4">
                <Trophy className="h-16 w-16 mx-auto text-warning" />
                <h1 className="text-2xl font-bold text-foreground">Sprint Complete!</h1>
                <p className="text-muted-foreground">
                  You've completed your 7-Day Stability Sprint. These skills are now part of your toolkit.
                </p>
                <Button onClick={() => navigate('/growth')} className="w-full mt-4">
                  View Your Growth
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  const handleComplete = async (reflectionNotes?: string) => {
    await completeDay.mutateAsync({ dayNumber: currentDay, reflectionNotes });
    if (currentDay === 7) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      toast({ title: '🎉 Sprint Complete!', description: 'You did it! Check your Growth page to see your progress.' });
    } else {
      toast({ title: `Day ${currentDay} complete!`, description: `Come back tomorrow for Day ${currentDay + 1}.` });
    }
  };

  const handleStart = async () => {
    if (!sprintStarted) {
      await startSprint.mutateAsync();
    }
  };

  // Not started yet
  if (!sprintStarted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="gap-1">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </Button>
        </header>
        <main className="container mx-auto px-4 py-8 max-w-lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="text-center space-y-3">
              <h1 className="text-3xl font-bold text-foreground">7-Day Stability Sprint</h1>
              <p className="text-muted-foreground">Build your mental health foundation in 7 days. Each day takes 3–5 minutes.</p>
            </div>
            <div className="space-y-3">
              {SPRINT_DAYS.map(day => (
                <Card key={day.day} className="bg-card">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                      {day.day}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-foreground">{day.title}</p>
                      <p className="text-xs text-muted-foreground">{day.subtitle}</p>
                    </div>
                    {day.day > 1 && !isPremium && (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button onClick={handleStart} size="lg" className="w-full">
              Begin Day 1
            </Button>
          </motion.div>
        </main>
      </div>
    );
  }

  // In progress — show current day
  const alreadyCompletedToday = completedDayNumbers.has(currentDay);
  const waitingForCooldown = alreadyCompletedToday || (!canUnlockNextDay && completedDayNumbers.has(currentDay - 1));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <span className="text-sm font-medium text-muted-foreground">Day {currentDay} of 7</span>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-lg space-y-6">
        <div className="flex justify-center">
          <SprintProgress completedDays={completedDayNumbers} currentDay={currentDay} />
        </div>

        {needsPremium ? (
          <Card className="text-center">
            <CardContent className="p-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Lock className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Upgrade to Continue Your Sprint</h2>
              <p className="text-sm text-muted-foreground">
                Day 1 is free. Unlock Days 2–7 with Premium to complete your reset.
              </p>
              <SubscriptionCard compact />
            </CardContent>
          </Card>
        ) : waitingForCooldown ? (
          <Card className="text-center">
            <CardContent className="p-8 space-y-3">
              <p className="text-lg font-semibold text-foreground">Day {completedDayNumbers.has(currentDay) ? currentDay : currentDay - 1} complete ✓</p>
              <p className="text-sm text-muted-foreground">
                Come back tomorrow for Day {completedDayNumbers.has(currentDay) ? currentDay + 1 : currentDay}. Each day unlocks 24 hours after completing the previous one.
              </p>
              <Button variant="outline" onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
            </CardContent>
          </Card>
        ) : (
          <SprintDayContent
            dayNumber={currentDay}
            onComplete={handleComplete}
            isCompleting={completeDay.isPending}
          />
        )}
      </main>
    </div>
  );
}
