import { useState, useEffect } from 'react';
import { AlertTriangle, Check, MessageCircle, Plus, TrendingDown, Trash2 } from 'lucide-react';
import type { Client } from './types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import tasksPhoto from '@/assets/topic-grounding.webp';
import { cn } from '@/lib/utils';

interface Task {
  id: string;
  text: string;
  done: boolean;
  /** Client the task is about, when it came from a suggestion. */
  client?: string;
}

interface Suggestion {
  key: string;
  text: string;
  reason: string;
  client: string;
  icon: typeof AlertTriangle;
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
  try { localStorage.setItem(storageKey(userId), JSON.stringify(tasks)); } catch { /* storage unavailable */ }
}

export function TherapistTaskManager({ clients }: TherapistTaskManagerProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronizes state with localStorage (an external store) when the signed-in user changes, not render-computable
    if (user) setTasks(loadTasks(user.id));
  }, [user]);

  useEffect(() => {
    if (user) saveTasks(user.id, tasks);
  }, [user, tasks]);

  // Suggestions from the caseload, hidden once the same task is on the list.
  const taken = new Set(tasks.map(task => task.text));
  const suggestions: Suggestion[] = [];
  clients.forEach(c => {
    const name = c.profile.nickname || t('clients.clientFallback');
    if (c.hasRiskFlag) suggestions.push({ key: `risk-${c.id}`, client: name, icon: AlertTriangle,
      text: t('taskManager.suggestCheckOn', 'Check on {{name}}', { name }),
      reason: t('taskManager.reasonRisk', 'Flagged for attention') });
    if (c.moodTrend === 'down') suggestions.push({ key: `mood-${c.id}`, client: name, icon: TrendingDown,
      text: t('taskManager.suggestReview', "Review {{name}}'s week", { name }),
      reason: t('taskManager.reasonMood', 'Mood is dropping this week') });
    if ((c.unreadMessages ?? 0) > 0) suggestions.push({ key: `reply-${c.id}`, client: name, icon: MessageCircle,
      text: t('taskManager.suggestReply', 'Reply to {{name}}', { name }),
      reason: t('taskManager.reasonReply', 'Sent you a message') });
  });
  const openSuggestions = suggestions.filter(s => !taken.has(s.text)).slice(0, 5);

  const addTask = (text: string, client?: string) => {
    if (!text.trim()) return;
    setTasks(prev => [...prev, { id: crypto.randomUUID(), text: text.trim(), done: false, client }]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(task => task.id === id ? { ...task, done: !task.done } : task));
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const pending = tasks.filter(task => !task.done);
  const done = tasks.filter(task => task.done);

  const summary = openSuggestions.length > 0
    ? t('taskManager.headerSummarySuggested', '{{count}} to do · {{suggested}} suggested', { count: pending.length, suggested: openSuggestions.length })
    : t('taskManager.headerSummary', '{{count}} to do', { count: pending.length });

  const row = (task: Task) => (
    <li key={task.id} className="flex items-center gap-3 px-4 py-3.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.text}
        onClick={() => toggleTask(task.id)}
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          task.done ? 'border-forest bg-forest text-forest-foreground' : 'border-border hover:border-forest',
        )}
      >
        {task.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('text-[15px] leading-snug text-foreground', task.done && 'text-muted-foreground line-through')}>{task.text}</p>
        {task.client && !task.done && <p className="mt-0.5 text-xs text-muted-foreground">{task.client}</p>}
      </div>
      <button
        type="button"
        onClick={() => removeTask(task.id)}
        aria-label={t('taskManager.removeTaskAria', { text: task.text })}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );

  return (
    <div className="space-y-6 px-4 pb-10 pt-4 sm:px-8">
      <PhotoHeader image={tasksPhoto} title={t('taskManager.title')} subtitle={summary} />

      {/* Add task */}
      <form
        onSubmit={e => { e.preventDefault(); addTask(newTask); }}
        className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-5 pr-1.5 shadow-sm focus-within:ring-2 focus-within:ring-ring"
      >
        <input
          aria-label={t('taskManager.addPlaceholder')}
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          placeholder={t('taskManager.addPlaceholder')}
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!newTask.trim()}
          aria-label={t('taskManager.add')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-forest-foreground disabled:opacity-40"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>

      {/* Suggestions */}
      {openSuggestions.length > 0 && (
        <section aria-labelledby="tasks-suggested">
          <h2 id="tasks-suggested" className="mb-2 px-1 text-sm font-semibold text-foreground">{t('taskManager.suggested')}</h2>
          <ul className="divide-y divide-amber-200/70 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30">
            {openSuggestions.map(s => {
              const Icon = s.icon;
              return (
                <li key={s.key} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium leading-snug text-foreground">{s.text}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{s.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addTask(s.text, s.client)}
                    aria-label={t('taskManager.addSuggestionAria', 'Add task: {{text}}', { text: s.text })}
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-card px-3 text-sm font-semibold text-forest shadow-sm"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" /> {t('taskManager.add')}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* To do */}
      <section aria-labelledby="tasks-todo">
        <h2 id="tasks-todo" className="mb-2 px-1 text-sm font-semibold text-foreground">{t('taskManager.toDo', 'To do')}</h2>
        {pending.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">{pending.map(row)}</ul>
        ) : (
          <p className="rounded-2xl border border-border bg-card px-4 py-5 text-center text-sm text-muted-foreground">
            {t('taskManager.emptyShort', 'Nothing to do. Add a task above.')}
          </p>
        )}
      </section>

      {/* Done */}
      {done.length > 0 && (
        <section aria-labelledby="tasks-done">
          <h2 id="tasks-done" className="mb-2 px-1 text-sm font-semibold text-foreground">{t('taskManager.doneTitle', 'Done · {{count}}', { count: done.length })}</h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">{done.map(row)}</ul>
        </section>
      )}
    </div>
  );
}
