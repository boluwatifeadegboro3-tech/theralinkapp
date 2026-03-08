import { useState, memo, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/lib/auth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TrendingUp, Target, Trophy, Pencil, X, HelpCircle, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const MOOD_LABELS: Record<number, string> = {
  3: 'Tough',
  4: 'Low',
  5: 'Okay',
  6: 'Fair',
  7: 'Good',
  8: 'Great',
  9: 'Wonderful',
  10: 'Amazing',
};

interface MoodGoalTrackerProps {
  checkIns: { mood_int: number; created_at: string | null }[];
  onReflectionNeeded?: (data: {
    goalTarget: number;
    avgMood: number | null;
    goalMet: boolean;
    weeklyCheckIns: number;
  }) => void;
}

export const MoodGoalTracker = memo(function MoodGoalTracker({ checkIns, onReflectionNeeded }: MoodGoalTrackerProps) {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [sliderValue, setSliderValue] = useState(7);

  const goalTarget = (profile as any)?.mood_goal_target as number | null;
  const goalSetAt = (profile as any)?.mood_goal_set_at as string | null;

  // Calculate suggested target from recent average
  const suggestedTarget = useMemo(() => {
    if (checkIns.length < 3) return 7;
    const recent = checkIns.slice(0, 14);
    const avg = recent.reduce((s, c) => s + c.mood_int, 0) / recent.length;
    return Math.min(10, Math.round(avg) + 1);
  }, [checkIns]);

  // Calculate this week's average mood (since goal was set, or last 7 days)
  const weekStart = useMemo(() => {
    if (goalSetAt) return new Date(goalSetAt);
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  }, [goalSetAt]);

  const weeklyCheckIns = useMemo(
    () => checkIns.filter(c => c.created_at && new Date(c.created_at) >= weekStart),
    [checkIns, weekStart]
  );

  const avgMood = useMemo(
    () => weeklyCheckIns.length > 0
      ? Math.round((weeklyCheckIns.reduce((s, c) => s + c.mood_int, 0) / weeklyCheckIns.length) * 10) / 10
      : null,
    [weeklyCheckIns]
  );

  const goalMet = goalTarget !== null && avgMood !== null && avgMood >= goalTarget;

  // Check if a weekly cycle has completed (7+ days since goal set)
  const weekCycleComplete = useMemo(() => {
    if (!goalSetAt || goalTarget === null) return false;
    const setDate = new Date(goalSetAt);
    const now = new Date();
    const daysSinceSet = (now.getTime() - setDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceSet >= 7;
  }, [goalSetAt, goalTarget]);

  // Trigger reflection modal when week cycle completes
  useEffect(() => {
    if (weekCycleComplete && goalTarget !== null && onReflectionNeeded) {
      const sessionKey = `mood_reflection_${goalSetAt}`;
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, 'true');
        onReflectionNeeded({
          goalTarget,
          avgMood,
          goalMet,
          weeklyCheckIns: weeklyCheckIns.length,
        });
      }
    }
  }, [weekCycleComplete, goalTarget, avgMood, goalMet, weeklyCheckIns.length, goalSetAt, onReflectionNeeded]);

  // Fire confetti once per day when goal is first met
  useEffect(() => {
    if (!goalMet) return;
    const confettiKey = `mood_goal_confetti_${new Date().toISOString().split('T')[0]}`;
    if (!sessionStorage.getItem(confettiKey)) {
      sessionStorage.setItem(confettiKey, 'true');
      setTimeout(() => confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } }), 300);
    }
  }, [goalMet]);

  const updateGoal = useMutation({
    mutationFn: async (target: number | null) => {
      if (!user) throw new Error('Not logged in');
      const updateData: any = {
        mood_goal_target: target,
        mood_goal_set_at: target !== null ? new Date().toISOString() : null,
      };
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      setEditing(false);
    },
  });

  const handleSave = useCallback(() => {
    updateGoal.mutate(sliderValue);
  }, [sliderValue, updateGoal]);

  const handleClear = useCallback(() => {
    updateGoal.mutate(null);
  }, [updateGoal]);

  // Fire confetti when goal met for first time this session
  const confettiKey = `mood_goal_confetti_${new Date().toISOString().split('T')[0]}`;
  if (goalMet && !sessionStorage.getItem(confettiKey)) {
    sessionStorage.setItem(confettiKey, 'true');
    setTimeout(() => confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } }), 300);
  }

  // Mid-week nudge: 3+ check-ins and below target
  const showMidWeekNudge = !weekCycleComplete
    && goalTarget !== null
    && weeklyCheckIns.length >= 3
    && avgMood !== null
    && avgMood < goalTarget;

  // No goal set — show setup prompt
  if (goalTarget === null && !editing) {
    return (
      <Card className="border-dashed border-2 border-muted">
        <CardContent className="p-5 flex flex-col items-center text-center gap-3">
          <Target className="h-8 w-8 text-muted-foreground" />
          <div>
            <p className="font-medium text-sm">Set a mood goal</p>
            <p className="text-xs text-muted-foreground">Pick a weekly average mood target to work toward</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Why set a mood goal?
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[220px] text-center">
                <p className="text-xs">Setting a gentle mood target helps you notice patterns, celebrate progress, and stay motivated on your wellness journey.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button size="sm" variant="outline" onClick={() => { setSliderValue(suggestedTarget); setEditing(true); }}>
            Set goal
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Mood Goal
          </span>
          {!editing && goalTarget !== null && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSliderValue(goalTarget); setEditing(true); }}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {editing ? (
            <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="text-center">
                <span className="text-3xl font-bold text-primary">{sliderValue}</span>
                <span className="text-sm text-muted-foreground">/10 target</span>
                <p className="text-xs text-muted-foreground mt-1">
                  {MOOD_LABELS[sliderValue] || ''}
                </p>
              </div>

              {/* Slider with labels */}
              <div className="space-y-1">
                <Slider min={3} max={10} step={1} value={[sliderValue]} onValueChange={([v]) => setSliderValue(v)} />
                <div className="flex justify-between text-[10px] text-muted-foreground px-1">
                  <span>Tough</span>
                  <span>Okay</span>
                  <span>Good</span>
                  <span>Amazing</span>
                </div>
              </div>

              {/* Suggested target hint */}
              {checkIns.length >= 3 && (
                <p className="text-xs text-muted-foreground text-center">
                  Based on your recent mood, we suggest <button className="text-primary font-medium underline" onClick={() => setSliderValue(suggestedTarget)}>{suggestedTarget}</button>
                </p>
              )}

              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={handleSave} disabled={updateGoal.isPending}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {goalTarget !== null && (
                <Button size="sm" variant="link" className="text-xs text-muted-foreground w-full" onClick={handleClear}>
                  Remove goal
                </Button>
              )}
            </motion.div>
          ) : (
            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-end justify-between mb-2">
                <div>
                  <p className="text-xs text-muted-foreground">Weekly average</p>
                  <p className={cn("text-2xl font-bold", goalMet ? "text-success" : "text-foreground")}>
                    {avgMood !== null ? avgMood : '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Target</p>
                  <p className="text-2xl font-bold text-primary">{goalTarget}</p>
                </div>
              </div>
              {/* Progress bar */}
              {avgMood !== null && goalTarget !== null && (
                <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className={cn("absolute inset-y-0 left-0 rounded-full", goalMet ? "bg-success" : "bg-primary")}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((avgMood / goalTarget) * 100, 100)}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              )}
              {goalMet && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1.5 mt-3 text-success text-sm font-medium"
                >
                  <Trophy className="h-4 w-4" />
                  Goal reached this week!
                </motion.div>
              )}

              {/* Mid-week nudge */}
              {showMidWeekNudge && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 p-3 rounded-lg bg-muted/50 border border-border"
                >
                  <div className="flex items-start gap-2">
                    <Heart className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-foreground">
                        You're at <span className="font-semibold">{avgMood}</span> so far — remember, small steps count
                      </p>
                      <Link
                        to="/skill-library"
                        className="text-xs text-primary hover:underline mt-1 inline-block"
                      >
                        Try a calming skill →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}

              {!goalMet && !showMidWeekNudge && avgMood !== null && weeklyCheckIns.length < 3 && (
                <p className="text-xs text-muted-foreground mt-2">
                  {weeklyCheckIns.length}/7 check-ins this week — keep going for accurate tracking
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
});
