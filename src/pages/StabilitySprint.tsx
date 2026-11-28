import { SplashScreen } from '@/components/SplashScreen';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SprintProgress } from '@/components/sprint/SprintProgress';
import { SprintDayContent } from '@/components/sprint/SprintDayContent';
import { useStabilitySprint, sprintDays } from '@/hooks/useStabilitySprint';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/hooks/use-toast';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useSmartBack } from '@/hooks/useSmartBack';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

export default function StabilitySprint() {
  const { t } = useTranslation('tools');
  usePageMeta({ title: t('stabilitySprint.meta.title'), description: t('stabilitySprint.meta.description') });
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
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
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SplashScreen />
      </div>
    );
  }

  // Sprint completed celebration
  if (sprintCompleted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
          <SmartBackButton fallback="/dashboard" label={t('stabilitySprint.dashboard')} />
        </header>
        <main className="container mx-auto px-4 py-8 max-w-lg">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Card className="text-center">
              <CardContent className="p-8 space-y-4">
                <Trophy className="h-16 w-16 mx-auto text-warning" />
                <h1 className="text-2xl font-bold text-foreground">{t('stabilitySprint.complete.title')}</h1>
                <p className="text-muted-foreground">
                  {t('stabilitySprint.complete.body')}
                </p>
                <Button onClick={() => navigate('/progress')} className="w-full mt-4">
                  {t('stabilitySprint.complete.viewGrowth')}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  const handleComplete = async (reflectionNotes?: string) => {
    try {
    await completeDay.mutateAsync({ dayNumber: currentDay, reflectionNotes });
    if (currentDay === 7) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      toast({ title: t('stabilitySprint.toasts.sprintCompleteTitle'), description: t('stabilitySprint.toasts.sprintCompleteDesc') });
    } else {
      toast({
        title: t('stabilitySprint.toasts.dayCompleteTitle', { day: currentDay }),
        description: t('stabilitySprint.toasts.dayCompleteDesc', { day: currentDay + 1 }),
      });
    }
    } catch {
      toast({ title: 'Your work has not been saved', description: 'Your answers are still here. Please try again.', variant: 'destructive' });
    }
  };

  const handleStart = async () => {
    if (!sprintStarted) {
      try { await startSprint.mutateAsync(); }
      catch { toast({ title: 'Could not start your programme', description: 'Please try again.', variant: 'destructive' }); }
    }
  };

  // Not started yet
  if (!sprintStarted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
          <SmartBackButton fallback="/dashboard" label={t('stabilitySprint.dashboard')} />
        </header>
        <main className="container mx-auto px-4 py-8 max-w-lg">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="text-center space-y-3">
              <h1 className="text-3xl font-bold text-foreground">{t('stabilitySprint.intro.title')}</h1>
              <p className="text-muted-foreground">{t('stabilitySprint.intro.body')}</p>
            </div>
            <div className="space-y-3">
              {sprintDays(t).map(day => (
                <Card key={day.day} className="bg-card">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                      {day.day}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-foreground">{day.title}</p>
                      <p className="text-xs text-muted-foreground">{day.subtitle}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button onClick={handleStart} disabled={startSprint.isPending} size="lg" className="w-full">
              {t('stabilitySprint.intro.begin')}
            </Button>
          </motion.div>
        </main>
      </div>
    );
  }

  // In progress. show current day
  const alreadyCompletedToday = completedDayNumbers.has(currentDay);
  const waitingForCooldown = alreadyCompletedToday || (!canUnlockNextDay && completedDayNumbers.has(currentDay - 1));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
        <SmartBackButton fallback="/dashboard" label={t('stabilitySprint.back')} />
        <span className="text-sm font-medium text-muted-foreground">{t('stabilitySprint.dayOf', { day: currentDay, total: 7 })}</span>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-lg space-y-6">
        <div className="flex justify-center">
          <SprintProgress completedDays={completedDayNumbers} currentDay={currentDay} />
        </div>

        {waitingForCooldown ? (
          <Card className="text-center">
            <CardContent className="p-8 space-y-3">
              <p className="text-lg font-semibold text-foreground">{t('stabilitySprint.cooldown.dayComplete', { day: completedDayNumbers.has(currentDay) ? currentDay : currentDay - 1 })}</p>
              <p className="text-sm text-muted-foreground">
                {t('stabilitySprint.cooldown.comeBackTomorrow', { day: completedDayNumbers.has(currentDay) ? currentDay + 1 : currentDay })}
              </p>
              <Button variant="outline" onClick={() => goBack()}>{t('stabilitySprint.cooldown.backToDashboard')}</Button>
            </CardContent>
          </Card>
        ) : (
          <SprintDayContent
            key={currentDay}
            dayNumber={currentDay}
            onComplete={handleComplete}
            isCompleting={completeDay.isPending}
          />
        )}
      </main>
    </div>
  );
}
