import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardList, CheckCircle2, Clock, AlertCircle, Eye } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import type { Assignment } from './types';
import { AssignmentOutcome } from './AssignmentOutcome';
import { AssignmentReviewDialog } from './AssignmentReviewDialog';
import { format } from '@/lib/dateFormat';

interface BetweenSessionActivityProps {
  assignments: Assignment[];
}

export function BetweenSessionActivity({ assignments, compact = false }: BetweenSessionActivityProps & { compact?: boolean }) {
  const { t } = useTranslation('therapist');
  const [reviewing, setReviewing] = useState<{ assignment: Assignment; statusLabel: string } | null>(null);
  const pending = assignments.filter(a => a.status === 'pending' || a.status === 'assigned');
  const completed = assignments.filter(a => a.status === 'completed');
  const overdue = assignments.filter(a => {
    if (!a.due_date || a.status === 'completed') return false;
    return new Date(a.due_date) < new Date();
  });

  const stats = [
    { label: t('betweenSessionActivity.statAssigned'), count: assignments.length, icon: ClipboardList, color: 'text-primary' },
    { label: t('betweenSessionActivity.statCompleted'), count: completed.length, icon: CheckCircle2, color: 'text-green-600 dark:text-green-400' },
    { label: t('betweenSessionActivity.statPending'), count: pending.length, icon: Clock, color: 'text-warning-foreground' },
    { label: t('betweenSessionActivity.statOverdue'), count: overdue.length, icon: AlertCircle, color: 'text-destructive' },
  ];

  return (
    <div className={compact ? 'space-y-4' : 'p-6 space-y-6'}>
      {!compact && (
      <div>
        <h2 className="text-lg font-semibold text-foreground">{t('betweenSessionActivity.heading')}</h2>
        <p className="text-sm text-muted-foreground mt-1">{t('betweenSessionActivity.subheading')}</p>
      </div>
      )}

      {!compact && (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(s => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-4">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="text-2xl font-bold text-foreground">{s.count}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      )}

      {/* Recent assignments list */}
      <div className={compact ? 'overflow-hidden rounded-[18px] border border-card-border bg-card' : 'rounded-2xl border border-border bg-card overflow-hidden'}>
        <div className={compact ? 'sr-only' : 'px-4 py-3 border-b border-border bg-muted/30'}>
          <h3 className="text-sm font-semibold text-foreground">{t('betweenSessionActivity.historyTitle', 'History of everything you have sent')}</h3>
        </div>
        {assignments.length === 0 ? (
          <EmptyState title={t('betweenSessionActivity.noAssignments')} compact />
        ) : (
          <div className="divide-y divide-border">
            {assignments.map(a => {
              const overdue = a.status !== 'completed' && !!a.due_date && new Date(a.due_date) < new Date();
              const statusColor = a.status === 'completed'
                ? 'bg-sage-pale text-forest'
                : overdue
                  ? 'bg-secondary/10 text-secondary'
                  : 'bg-muted text-foreground/70';
              const statusLabel = a.status === 'completed'
                ? t('betweenSessionActivity.status.done', 'Done')
                : overdue
                  ? t('betweenSessionActivity.status.overdue', 'Overdue')
                  : a.status === 'in_progress'
                    ? t('betweenSessionActivity.status.started', 'Started')
                    : t('betweenSessionActivity.status.notStarted', 'Not started');

              return (
                <div key={a.id} className="px-4 py-3">
                <div className={compact ? 'flex flex-wrap items-center gap-x-3 gap-y-2.5' : 'flex items-center gap-3'}>
                  <div className={compact ? 'min-w-0 flex-1 basis-60' : 'min-w-0 flex-1'}>
                    <p className={compact ? 'break-words text-[16px] font-semibold leading-snug text-foreground' : 'text-sm font-medium truncate'}>{a.title}</p>
                    <p className="text-[13px] text-muted-foreground">
                      {!compact && a.client?.nickname ? `${a.client.nickname} · ` : ''}{t('betweenSessionActivity.sentOn', 'Sent {{date}}', { date: format(new Date(a.created_at), 'd MMM yyyy') })}
                    </p>
                    {a.instructions && <p className="text-xs text-foreground/70 mt-1 line-clamp-3">{a.instructions}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewing({ assignment: a, statusLabel })}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1 text-[12px] font-medium text-foreground hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={t('betweenSessionActivity.reviewAria', 'Review what you sent: {{title}}', { title: a.title })}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" /> {t('betweenSessionActivity.review', 'Review')}
                  </button>
                  <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${statusColor}`}>
                    {statusLabel}
                  </span>
                </div>
                {a.status === 'completed' && <AssignmentOutcome assignment={a} />}
                </div>
              );
            })}
          </div>
        )}
      </div>
      {reviewing && (
        <AssignmentReviewDialog
          assignment={reviewing.assignment}
          statusLabel={reviewing.statusLabel}
          open
          onOpenChange={(o) => { if (!o) setReviewing(null); }}
        />
      )}
    </div>
  );
}
