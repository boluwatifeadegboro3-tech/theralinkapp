import { useState, useCallback } from 'react';
import { Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const GOALS = [
  { id: 'anxiety', label: 'Anxiety & Worry', icon: '😰' },
  { id: 'stress', label: 'Stress & Burnout', icon: '🔥' },
  { id: 'depression', label: 'Low Mood & Depression', icon: '😔' },
  { id: 'overthinking', label: 'Overthinking & Rumination', icon: '🧠' },
  { id: 'relationships', label: 'Relationship Challenges', icon: '💔' },
  { id: 'self_worth', label: 'Self-Worth & Confidence', icon: '💪' },
  { id: 'focus', label: 'Focus & Productivity', icon: '🎯' },
  { id: 'life_transitions', label: 'Life Transitions', icon: '🦋' },
];

interface GoalSettingsProps {
  userId: string;
  currentGoals: string[];
  onGoalsUpdate: (goals: string[]) => void;
}

export function GoalSettings({ userId, currentGoals, onGoalsUpdate }: GoalSettingsProps) {
  const [selectedGoals, setSelectedGoals] = useState<string[]>(currentGoals);
  const [saving, setSaving] = useState<string | null>(null);
  const { toast } = useToast();

  const toggleGoal = useCallback(async (goalId: string) => {
    const isSelected = selectedGoals.includes(goalId);
    const newGoals = isSelected
      ? selectedGoals.filter(g => g !== goalId)
      : [...selectedGoals, goalId];

    setSelectedGoals(newGoals);
    setSaving(goalId);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ onboarding_goals: newGoals.length > 0 ? newGoals : null })
        .eq('id', userId);

      if (error) throw error;
      onGoalsUpdate(newGoals);
    } catch (error: any) {
      // Revert on error
      setSelectedGoals(selectedGoals);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save focus areas.',
        variant: 'destructive',
      });
    } finally {
      setSaving(null);
    }
  }, [selectedGoals, userId, onGoalsUpdate, toast]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Focus Areas
        </CardTitle>
        <CardDescription className="mt-1">
          Tap to toggle what you're working on. Changes save automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {GOALS.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            const isSaving = saving === goal.id;
            return (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                disabled={isSaving}
                className={cn(
                  'p-3 rounded-lg border-2 text-left transition-all active:scale-[0.97]',
                  isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50',
                  isSaving && 'opacity-60'
                )}
              >
                <span className="text-lg mb-1 block">{goal.icon}</span>
                <span className={cn(
                  'text-xs font-medium',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {goal.label}
                </span>
              </button>
            );
          })}
        </div>
        {selectedGoals.length === 0 && (
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Select at least one area to personalise your experience.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
