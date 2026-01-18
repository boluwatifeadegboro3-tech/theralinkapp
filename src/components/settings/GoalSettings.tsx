import { useState } from 'react';
import { Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const toggleGoal = (goalId: string) => {
    if (selectedGoals.includes(goalId)) {
      setSelectedGoals(selectedGoals.filter(g => g !== goalId));
    } else {
      setSelectedGoals([...selectedGoals, goalId]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ onboarding_goals: selectedGoals.length > 0 ? selectedGoals : null })
        .eq('id', userId);

      if (error) throw error;

      onGoalsUpdate(selectedGoals);
      setIsEditing(false);
      toast({
        title: 'Goals updated',
        description: 'Your focus areas have been saved.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save goals.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSelectedGoals(currentGoals);
    setIsEditing(false);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              What I'm Working On
            </CardTitle>
            <CardDescription className="mt-1">
              Your focus areas help us personalize recommendations.
            </CardDescription>
          </div>
          {!isEditing && (
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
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
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Goals'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentGoals.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {currentGoals.map(goalId => {
                  const goal = GOALS.find(g => g.id === goalId);
                  if (!goal) return null;
                  return (
                    <Badge key={goalId} variant="secondary" className="text-xs py-1">
                      <span className="mr-1">{goal.icon}</span>
                      {goal.label}
                    </Badge>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No goals set yet. Click Edit to add what you're working on.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
