import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target, ArrowRight, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const GOALS = [
  { id: 'anxiety', label: 'Anxiety & Worry', icon: '😰' },
  { id: 'stress', label: 'Stress & Burnout', icon: '🔥' },
  { id: 'depression', label: 'Low Mood & Depression', icon: '😔' },
  { id: 'overthinking', label: 'Overthinking & Rumination', icon: '🧠' },
  { id: 'relationships', label: 'Relationship Challenges', icon: '💔' },
  { id: 'self_worth', label: 'Self-Worth & Confidence', icon: '💪' },
  { id: 'focus', label: 'Focus & Productivity', icon: '🎯' },
  { id: 'life_transitions', label: 'Life Transitions', icon: '🦋' },
  { id: 'trauma', label: 'Trauma & Past Events', icon: '🛡️' },
];

interface GoalSelectorProps {
  selectedGoals: string[];
  onChange: (goals: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function GoalSelector({ selectedGoals, onChange, onNext, onBack }: GoalSelectorProps) {
  const toggleGoal = (goalId: string) => {
    if (selectedGoals.includes(goalId)) {
      onChange(selectedGoals.filter(g => g !== goalId));
    } else {
      onChange([...selectedGoals, goalId]);
    }
  };

  return (
    <Card className="animate-scale-in">
      <CardHeader>
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Target className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>What brings you here?</CardTitle>
        <CardDescription>
          Select what you'd like to work on. This helps us recommend the right tracks for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-3">
          {GOALS.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            return (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={cn(
                  'p-3 rounded-lg border-2 text-left transition-all',
                  isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <span className="text-xl mb-1 block">{goal.icon}</span>
                <span className={cn(
                  'text-sm font-medium',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {goal.label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Select one or more. You can change this anytime.
        </p>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            variant="hero"
            className="flex-1"
            onClick={onNext}
            disabled={selectedGoals.length === 0}
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
