import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Trophy, Heart, Wind, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import confetti from 'canvas-confetti';

interface MoodGoalReflectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goalTarget: number;
  avgMood: number | null;
  goalMet: boolean;
  weeklyCheckIns: number;
}

export function MoodGoalReflection({
  open,
  onOpenChange,
  goalTarget,
  avgMood,
  goalMet,
  weeklyCheckIns,
}: MoodGoalReflectionProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [breathingActive, setBreathingActive] = useState(false);
  const [reflection1, setReflection1] = useState('');
  const [reflection2, setReflection2] = useState('');

  const gap = avgMood !== null ? Math.round((goalTarget - avgMood) * 10) / 10 : null;
  const progress = avgMood !== null ? Math.min((avgMood / goalTarget) * 100, 100) : 0;

  // Fire confetti for goal met
  useEffect(() => {
    if (open && goalMet) {
      setTimeout(() => confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } }), 400);
    }
  }, [open, goalMet]);

  // Breathing cycle
  useEffect(() => {
    if (!breathingActive) return;
    const phases: Array<{ phase: 'inhale' | 'hold' | 'exhale'; duration: number }> = [
      { phase: 'inhale', duration: 4000 },
      { phase: 'hold', duration: 4000 },
      { phase: 'exhale', duration: 6000 },
    ];

    let phaseIndex = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const runPhase = () => {
      setBreathPhase(phases[phaseIndex].phase);
      timeout = setTimeout(() => {
        phaseIndex++;
        if (phaseIndex >= phases.length) {
          phaseIndex = 0;
          setBreathCount(prev => {
            if (prev + 1 >= 3) {
              setBreathingActive(false);
              return 0;
            }
            return prev + 1;
          });
        }
        runPhase();
      }, phases[phaseIndex].duration);
    };

    runPhase();
    return () => clearTimeout(timeout);
  }, [breathingActive]);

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
      onOpenChange(false);
    },
  });

  const handleKeep = useCallback(() => {
    // Reset the goal-set date to start a new week
    updateGoal.mutate(goalTarget);
  }, [goalTarget, updateGoal]);

  const handleRaise = useCallback(() => {
    updateGoal.mutate(Math.min(10, goalTarget + 1));
  }, [goalTarget, updateGoal]);

  const handleAdjust = useCallback(() => {
    // Lower by 1 to make it more achievable
    updateGoal.mutate(Math.max(3, goalTarget - 1));
  }, [goalTarget, updateGoal]);

  const handleRemove = useCallback(() => {
    updateGoal.mutate(null);
  }, [updateGoal]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {goalMet ? (
            <motion.div
              key="met"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-6 text-center space-y-5"
            >
              <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <Trophy className="h-8 w-8 text-success" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  You hit your mood goal! 🎉
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Your average was <span className="font-semibold text-success">{avgMood}</span> this week — that's at or above your target of {goalTarget}.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button onClick={handleKeep} disabled={updateGoal.isPending}>
                  Keep my goal
                </Button>
                {goalTarget < 10 && (
                  <Button variant="outline" onClick={handleRaise} disabled={updateGoal.isPending}>
                    Raise it to {goalTarget + 1}
                  </Button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="not-met"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-6 space-y-5"
            >
              {/* Warm header */}
              <div className="text-center space-y-3">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    Progress isn't always linear
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    And that's okay — every week is different.
                  </p>
                </div>
              </div>

              {/* How close */}
              {avgMood !== null && (
                <div className="space-y-2">
                  <p className="text-sm text-foreground text-center">
                    You averaged <span className="font-semibold">{avgMood}</span>
                    {gap !== null && gap > 0 && (
                      <>, just <span className="font-semibold text-primary">{gap}</span> away from your target of {goalTarget}</>
                    )}
                  </p>
                  <div className="relative h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full bg-primary/70"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground text-center">
                    {weeklyCheckIns} check-in{weeklyCheckIns !== 1 ? 's' : ''} this week
                  </p>
                </div>
              )}

              {/* Breathing / grounding section */}
              <div className="border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setBreathingOpen(!breathingOpen)}
                  className="w-full flex items-center justify-between p-3 text-sm text-foreground hover:bg-muted/30 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Wind className="h-4 w-4 text-primary" />
                    Take a moment to breathe
                  </span>
                  {breathingOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                <AnimatePresence>
                  {breathingOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 pt-0 flex flex-col items-center gap-4">
                        {!breathingActive ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setBreathingActive(true); setBreathCount(0); }}
                          >
                            Start 3 breaths
                          </Button>
                        ) : (
                          <div className="flex flex-col items-center gap-3">
                            <motion.div
                              className="w-20 h-20 rounded-full border-2 border-primary/40 flex items-center justify-center"
                              animate={{
                                scale: breathPhase === 'inhale' ? 1.3 : breathPhase === 'hold' ? 1.3 : 1,
                                borderColor: breathPhase === 'hold'
                                  ? 'hsl(var(--primary) / 0.6)'
                                  : 'hsl(var(--primary) / 0.3)',
                              }}
                              transition={{ duration: breathPhase === 'inhale' ? 4 : breathPhase === 'exhale' ? 6 : 0.3 }}
                            >
                              <span className="text-xs text-primary font-medium capitalize">
                                {breathPhase}
                              </span>
                            </motion.div>
                            <p className="text-xs text-muted-foreground">
                              Breath {breathCount + 1} of 3
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Reflection prompts */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">
                    What felt hard this week? <span className="italic">(optional)</span>
                  </label>
                  <Textarea
                    value={reflection1}
                    onChange={(e) => setReflection1(e.target.value)}
                    placeholder="No judgment — just notice..."
                    className="resize-none h-16 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">
                    What's one small thing that helped? <span className="italic">(optional)</span>
                  </label>
                  <Textarea
                    value={reflection2}
                    onChange={(e) => setReflection2(e.target.value)}
                    placeholder="Even the smallest thing counts..."
                    className="resize-none h-16 text-sm"
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2">
                <Button onClick={handleKeep} disabled={updateGoal.isPending}>
                  Keep trying — I've got this
                </Button>
                <Button variant="outline" onClick={handleAdjust} disabled={updateGoal.isPending}>
                  Adjust to {Math.max(3, goalTarget - 1)}
                </Button>
                <Button
                  variant="ghost"
                  className="text-xs text-muted-foreground"
                  onClick={handleRemove}
                  disabled={updateGoal.isPending}
                >
                  Remove goal for now
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
