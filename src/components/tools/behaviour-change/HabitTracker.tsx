import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { startOfWeek, addDays, isSameDay } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

interface Habit {
  id: string;
  name: string;
}

interface HabitEntry {
  habit_id: string;
  date: string;
  completed: boolean;
}

export function HabitTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('tools');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [newHabit, setNewHabit] = useState('');
  const [loading, setLoading] = useState(true);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  async function loadData() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', user.id)
      .eq('tool_type', 'habit_tracker')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data?.[0]?.entry_data) {
      const stored = data[0].entry_data as any;
      setHabits(stored.habits || []);
      setEntries(stored.entries || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadData();
  }, [user]);

  async function saveData(updatedHabits: Habit[], updatedEntries: HabitEntry[]): Promise<boolean> {
    if (!user) return false;
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'habit_tracker',
      entryData: { habits: updatedHabits, entries: updatedEntries },
    });
    if (error) {
      console.warn('habit tracker save failed', error);
      return false;
    }
    return true;
  }

  async function addHabit() {
    if (!newHabit.trim()) return;
    const habit: Habit = { id: crypto.randomUUID(), name: newHabit.trim() };
    const updated = [...habits, habit];
    const previousHabits = habits;
    setHabits(updated);
    setNewHabit('');
    const ok = await saveData(updated, entries);
    if (ok) {
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: `Habit goal: ${habit.name}`, source_type: 'tool_entry' }));
      notifySaved(t('habitTracker.habitAdded'));
    } else {
      setHabits(previousHabits);
      setNewHabit(habit.name);
      toast({ title: t('habitTracker.toastSaveFailedTitle'), variant: 'destructive' });
    }
  }

  async function removeHabit(id: string) {
    const previousHabits = habits;
    const previousEntries = entries;
    const updated = habits.filter(h => h.id !== id);
    const updatedEntries = entries.filter(e => e.habit_id !== id);
    setHabits(updated);
    setEntries(updatedEntries);
    const ok = await saveData(updated, updatedEntries);
    if (!ok) {
      setHabits(previousHabits);
      setEntries(previousEntries);
      toast({ title: t('habitTracker.toastSaveFailedTitle'), variant: 'destructive' });
    }
  }

  async function toggleEntry(habitId: string, date: Date) {
    const dateStr = format(date, 'yyyy-MM-dd');
    const existing = entries.find(e => e.habit_id === habitId && e.date === dateStr);
    const previousEntries = entries;
    let updatedEntries: HabitEntry[];
    if (existing) {
      updatedEntries = entries.map(e =>
        e.habit_id === habitId && e.date === dateStr
          ? { ...e, completed: !e.completed }
          : e
      );
    } else {
      updatedEntries = [...entries, { habit_id: habitId, date: dateStr, completed: true }];
    }
    setEntries(updatedEntries);
    const ok = await saveData(habits, updatedEntries);
    if (!ok) {
      setEntries(previousEntries);
      toast({ title: t('habitTracker.toastSaveFailedTitle'), variant: 'destructive' });
    }
  }

  function isCompleted(habitId: string, date: Date): boolean {
    const dateStr = format(date, 'yyyy-MM-dd');
    return entries.find(e => e.habit_id === habitId && e.date === dateStr)?.completed ?? false;
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{t('habitTracker.title')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('habitTracker.description')}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('habitTracker.howToSummary'),
            steps: t('habitTracker.howToSteps', { returnObjects: true }) as string[],
          }} />
          {/* Add habit */}
          <div className="flex gap-2">
            <Input
              placeholder={t('habitTracker.addPlaceholder')}
              value={newHabit}
              onChange={e => setNewHabit(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addHabit()}
              className="text-sm"
            />
            <Button size="sm" onClick={addHabit} disabled={!newHabit.trim()} aria-label={t('habitTracker.addHabitAriaLabel', 'Add habit')}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {habits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              {t('habitTracker.emptyState')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left text-xs text-muted-foreground font-medium pb-2 pr-2 min-w-[120px]">{t('habitTracker.habitColumn')}</th>
                    {weekDays.map(d => (
                      <th key={d.toISOString()} className={`text-center text-xs font-medium pb-2 px-1 ${isSameDay(d, new Date()) ? 'text-primary' : 'text-muted-foreground'}`}>
                        {format(d, 'EEE')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {habits.map(habit => (
                    <tr key={habit.id} className="border-t border-border/30">
                      <td className="py-2 pr-2">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm text-foreground truncate">{habit.name}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeHabit(habit.id)}
                            className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                            aria-label={t('habitTracker.removeHabitAriaLabel', 'Remove {{name}}', { name: habit.name })}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                      {weekDays.map(d => {
                        const done = isCompleted(habit.id, d);
                        return (
                          <td key={d.toISOString()} className="text-center py-2 px-1">
                            <button
                              onClick={() => toggleEntry(habit.id, d)}
                              className={`w-7 h-7 rounded-md border transition-all ${done ? 'bg-primary text-primary-foreground border-primary' : 'border-border/50 hover:border-primary/30'}`}
                              aria-pressed={done}
                              aria-label={t('habitTracker.toggleDayAriaLabel', '{{habit}} on {{day}}', { habit: habit.name, day: format(d, 'EEEE') })}
                            >
                              {done && <Check className="h-3.5 w-3.5 mx-auto" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
