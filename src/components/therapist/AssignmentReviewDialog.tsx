import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format } from '@/lib/dateFormat';
import { externalAssignmentUrl, opensExternally } from '@/lib/assignmentRoutes';
import { AssignmentOutcome } from './AssignmentOutcome';
import type { Assignment } from './types';

/**
 * "Review" on a practice you sent: what you sent, your note, and where the
 * client is with it. Opens in place; the client's own screens are never
 * opened as the therapist. Library guides can be read on their public page.
 */
export function AssignmentReviewDialog({
  assignment,
  statusLabel,
  open,
  onOpenChange,
}: {
  assignment: Assignment;
  statusLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation('therapist');
  const name = assignment.client?.nickname || t('betweenSessionActivity.clientFallback', 'Client');
  const kind = t(`assignmentReview.types.${assignment.assignment_type}`, {
    defaultValue: assignment.assignment_type.replace(/_/g, ' '),
  });
  const guideId = assignment.assignment_type === 'library_guide' ? assignment.suggestion_target : null;
  const readHref = guideId && /^[a-z0-9-]+$/i.test(guideId)
    ? `/library/${encodeURIComponent(guideId)}`
    : opensExternally(assignment)
      ? externalAssignmentUrl(assignment)
      : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-[22px] font-normal leading-tight">{assignment.title}</DialogTitle>
          <DialogDescription>
            {t('assignmentReview.meta', '{{kind}} · Sent {{sent}}', { kind, sent: format(new Date(assignment.created_at), 'd MMM yyyy') })}
            {assignment.due_date ? ` · ${t('assignmentReview.due', 'Due {{date}}', { date: format(new Date(assignment.due_date), 'd MMM') })}` : ''}
          </DialogDescription>
        </DialogHeader>

        <section className="space-y-1.5">
          <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {t('assignmentReview.yourNote', 'Your note to {{name}}', { name })}
          </h3>
          <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-foreground">
            {assignment.instructions?.trim() || <span className="text-muted-foreground">{t('assignmentReview.noNote', 'You did not add a note.')}</span>}
          </p>
          {readHref && (
            <a
              href={readHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              {guideId ? t('assignmentReview.readGuide', 'Read the guide') : t('assignmentReview.openLink', 'Open the link')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </section>

        <section className="space-y-1.5 border-t border-border pt-4">
          <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {t('assignmentReview.whereTheyAre', 'Where {{name}} is', { name })}
          </h3>
          <p className="text-[14.5px] font-medium text-foreground">{statusLabel}</p>
          {assignment.status === 'completed' ? (
            <AssignmentOutcome assignment={assignment} />
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('assignmentReview.notDoneYet', 'You will see what {{name}} wrote here once they finish it.', { name })}
            </p>
          )}
        </section>
      </DialogContent>
    </Dialog>
  );
}
