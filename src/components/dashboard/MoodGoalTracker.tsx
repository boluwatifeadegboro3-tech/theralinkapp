import { useState, memo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TrendingUp, Target, Trophy, Pencil, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

interface MoodGoalTrackerProps {
  checkIns: { mood_int: number; created_at: string | null }[];
}

export const MoodGoalTracker = memo(function MoodGoalTracker({ checkIns }: MoodGoalTrackerProps) {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [sliderValue, setSliderValue] = useState(7);

  const goalTarget = (profile as any)?.mood_goal_target as number | null;

  // Calculate this week's average mood
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weeklyCheckIns = checkIns.filter(c => c.created_at && new Date(c.created_at) >= weekStart);
  const avgMood = weeklyCheckIns.length > 0
    ? Math.round((weeklyCheckIns.reduce((s, c) => s + c.mood_int, 0) / weeklyCheckIns.length) * 10) / 10
    : null;

  const goalMet = goalTarget !== null && avgMood !== null && avgMood >= goalTarget;

  const updateGoal = useMutation({
    mutationFn: async (target: number | null) => {
      if (!user) throw new Error('Not logged in');
      const { error } = await supabase
        .from('profiles')
        .update({ mood_goal_target: target } as any)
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
          <Button size="sm" variant="outline" onClick={() => { setSliderValue(7); setEditing(true); }}>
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
              </div>
              <Slider min={3} max={10} step={1} value={[sliderValue]} onValueChange={([v]) => setSliderValue(v)} />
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
              {!goalMet && avgMood !== null && weeklyCheckIns.length < 3 && (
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
