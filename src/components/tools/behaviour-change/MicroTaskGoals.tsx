import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Check, Target, Trash2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

interface MicroTask {
  id: string;
  text: string;
  completed: boolean;
}

interface Goal {
  id: string;
  title: string;
  tasks: MicroTask[];
  created_at: string;
}

export function MicroTaskGoals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('tools');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [newTask, setNewTask] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  async function loadData() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', user.id)
      .eq('tool_type', 'micro_goals')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data?.[0]?.entry_data) {
      setGoals((data[0].entry_data as any).goals || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadData();
  }, [user]);

  async function saveData(updatedGoals: Goal[]) {
    if (!user) return false;
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'micro_goals',
      entryData: { goals: updatedGoals },
    });
    if (error) notifySaveFailed();
    return !error;
  }

  function addGoal() {
    if (!newGoal.trim()) return;
    const goal: Goal = {
      id: crypto.randomUUID(),
      title: newGoal.trim(),
      tasks: [],
      created_at: new Date().toISOString(),
    };
    const updated = [goal, ...goals];
    setGoals(updated);
    setNewGoal('');
    void saveData(updated).then((ok) => { if (ok) notifySaved(goal.title); });
    import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: `Goal: ${goal.title}`, source_type: 'tool_entry' }));
  }

  function deleteGoal(goalId: string) {
    const updated = goals.filter(g => g.id !== goalId);
    setGoals(updated);
    saveData(updated);
  }

  function addTask(goalId: string) {
    const text = newTask[goalId]?.trim();
    if (!text) return;
    const task: MicroTask = { id: crypto.randomUUID(), text, completed: false };
    const updated = goals.map(g =>
      g.id === goalId ? { ...g, tasks: [...g.tasks, task] } : g
    );
    setGoals(updated);
    setNewTask(prev => ({ ...prev, [goalId]: '' }));
    saveData(updated);
  }

  function toggleTask(goalId: string, taskId: string) {
    const updated = goals.map(g =>
      g.id === goalId
        ? { ...g, tasks: g.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) }
        : g
    );
    setGoals(updated);
    saveData(updated);

    const goal = updated.find(g => g.id === goalId);
    if (goal && goal.tasks.every(t => t.completed) && goal.tasks.length > 0) {
      toast({ title: t('microTaskGoals.goalCompleted'), description: goal.title });
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            {t('microTaskGoals.title')}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('microTaskGoals.description')}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('microTaskGoals.howToSummary'),
            steps: t('microTaskGoals.howToSteps', { returnObjects: true }) as string[],
          }} />
          <div className="flex gap-2">
            <Input
              placeholder={t('microTaskGoals.goalPlaceholder')}
              value={newGoal}
              onChange={e => setNewGoal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGoal()}
              className="text-sm"
            />
            <Button size="sm" onClick={addGoal} disabled={!newGoal.trim()} aria-label={t('microTaskGoals.addGoalAriaLabel', 'Add goal')}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {goals.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              {t('microTaskGoals.emptyState')}
            </p>
          ) : (
            <div className="space-y-4">
              {goals.map(goal => {
                const completed = goal.tasks.filter(t => t.completed).length;
                const total = goal.tasks.length;
                const progress = total > 0 ? (completed / total) * 100 : 0;

                return (
                  <Card key={goal.id}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{goal.title}</p>
                        {total > 0 && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <Progress value={progress} className="h-1.5 flex-1" aria-label={t('microTaskGoals.goalProgressAriaLabel', '{{goal}} progress', { goal: goal.title })} />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">{completed}/{total}</span>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteGoal(goal.id)}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        aria-label={t('microTaskGoals.deleteGoalAriaLabel', 'Delete {{goal}}', { goal: goal.title })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Tasks */}
                    <div className="space-y-1.5">
                      {goal.tasks.map(task => (
                        <button
                          key={task.id}
                          onClick={() => toggleTask(goal.id, task.id)}
                          className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md hover:bg-muted/50 transition-colors"
                        >
                          <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all ${task.completed ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>
                            {task.completed && <Check className="h-3 w-3" />}
                          </div>
                          <span className={`text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                            {task.text}
                          </span>
                        </button>
                      ))}
                    </div>

                    {goal.tasks.length < 5 && (
                      <div className="flex gap-2">
                        <Input
                          placeholder={t('microTaskGoals.taskPlaceholder')}
                          value={newTask[goal.id] || ''}
                          onChange={e => setNewTask(prev => ({ ...prev, [goal.id]: e.target.value }))}
                          onKeyDown={e => e.key === 'Enter' && addTask(goal.id)}
                          className="text-xs h-8"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => addTask(goal.id)}
                          className="h-8 px-2"
                          aria-label={t('microTaskGoals.addTaskAriaLabel', 'Add task')}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
