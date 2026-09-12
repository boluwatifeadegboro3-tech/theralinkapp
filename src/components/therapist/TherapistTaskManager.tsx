import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Client } from './types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';

interface Task {
  id: string;
  text: string;
  done: boolean;
}

interface TherapistTaskManagerProps {
  clients: Client[];
}

// Namespaced per therapist so a shared/clinic computer never mixes one
// therapist's private task list into another's (was a single global key).
const storageKey = (userId: string) => `theralink-therapist-tasks-${userId}`;

function loadTasks(userId: string): Task[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveTasks(userId: string, tasks: Task[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(tasks));
}

export function TherapistTaskManager({ clients }: TherapistTaskManagerProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (user) setTasks(loadTasks(user.id));
  }, [user]);

  useEffect(() => {
    if (user) saveTasks(user.id, tasks);
  }, [user, tasks]);

  // Auto-generated suggestions
  const suggestions: string[] = [];
  clients.forEach(c => {
    if (c.hasRiskFlag) suggestions.push(`Check on ${c.profile.nickname || 'Client'}. risk flag`);
    if (c.moodTrend === 'down') suggestions.push(`Review ${c.profile.nickname || 'Client'}. mood declining`);
    if ((c.unreadMessages ?? 0) > 0) suggestions.push(`Reply to ${c.profile.nickname || 'Client'}`);
  });

  const addTask = (text: string) => {
    if (!text.trim()) return;
    setTasks(prev => [...prev, { id: crypto.randomUUID(), text: text.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Tasks</h2>
        <p className="text-sm text-muted-foreground mt-1">Track follow-ups and to-dos for your practice.</p>
      </div>

      {/* Add task */}
      <div className="flex gap-2">
        <Input
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask(newTask)}
          placeholder="Add a task..."
          className="flex-1"
        />
        <Button size="sm" onClick={() => addTask(newTask)} disabled={!newTask.trim()}>
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Suggested</p>
          {suggestions.slice(0, 5).map((s, i) => (
            <button
              key={i}
              onClick={() => addTask(s)}
              className="w-full text-left text-sm px-3 py-2 rounded-xl border border-dashed border-border hover:bg-accent transition-colors text-muted-foreground"
            >
              + {s}
            </button>
          ))}
        </div>
      )}

      {/* Task list */}
      <div className="space-y-1.5">
        {pending.map(t => (
          <div key={t.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-card border border-border">
            <input type="checkbox" checked={false} onChange={() => toggleTask(t.id)} className="accent-primary" />
            <span className="text-sm flex-1">{t.text}</span>
            <button onClick={() => removeTask(t.id)} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {done.length > 0 && (
          <>
            <p className="text-[11px] text-muted-foreground pt-3">Completed ({done.length})</p>
            {done.map(t => (
              <div key={t.id} className="flex items-center gap-3 px-3 py-2 rounded-xl opacity-50">
                <input type="checkbox" checked onChange={() => toggleTask(t.id)} className="accent-primary" />
                <span className="text-sm flex-1 line-through">{t.text}</span>
                <button onClick={() => removeTask(t.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </>
        )}
        {pending.length === 0 && done.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No tasks yet. Add one above or click a suggestion.</p>
        )}
      </div>
    </div>
  );
}
