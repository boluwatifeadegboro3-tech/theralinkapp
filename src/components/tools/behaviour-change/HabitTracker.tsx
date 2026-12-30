import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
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
import { stepInput } from '@/components/layout/StepParts';
import { cn } from '@/lib/utils';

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
    <div className="mx-auto w-full max-w-2xl">
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void addHabit(); }}>
        <Input
          placeholder={t('habitTracker.addPlaceholder')}
          aria-label={t('habitTracker.addHabitAriaLabel', 'Add habit')}
          value={newHabit}
          maxLength={80}
          onChange={e => setNewHabit(e.target.value)}
          className={stepInput}
        />
        <Button type="submit" size="icon" disabled={!newHabit.trim()} aria-label={t('habitTracker.addHabitAriaLabel', 'Add habit')} className="h-[54px] w-[54px] shrink-0 rounded-full">
          <Plus className="h-5 w-5" aria-hidden="true" />
        </Button>
      </form>

      {habits.length === 0 ? (
        <p className="mt-8 text-[16px] text-muted-foreground">{t('habitTracker.emptyState')}</p>
      ) : (
        <ul className="mt-7 divide-y divide-card-border">
          {habits.map(habit => (
            <li key={habit.id} className="py-5 first:pt-0">
              <div className="flex items-center justify-between gap-3">
                <h3 className="break-words text-[17px] font-semibold leading-snug text-foreground">{habit.name}</h3>
                <button type="button" onClick={() => removeHabit(habit.id)} aria-label={t('habitTracker.removeHabitAriaLabel', 'Remove {{name}}', { name: habit.name })}
                  className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 grid max-w-md grid-cols-7 gap-1.5">
                {weekDays.map(d => {
                  const done = isCompleted(habit.id, d);
                  const today = isSameDay(d, new Date());
                  return (
                    <button key={d.toISOString()} type="button" onClick={() => toggleEntry(habit.id, d)} aria-pressed={done}
                      aria-label={t('habitTracker.toggleDayAriaLabel', '{{habit}} on {{day}}', { habit: habit.name, day: format(d, 'EEEE') })}
                      className={cn('flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border text-[12.5px] transition-colors',
                        done ? 'border-forest bg-forest text-background' : today ? 'border-forest bg-card text-foreground' : 'border-card-border bg-card text-muted-foreground hover:bg-muted')}>
                      <span>{format(d, 'EEE')}</span>
                      <Check className={cn('h-4 w-4', !done && 'opacity-0')} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
