import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { milestoneTitle, missingRequired, type ReviewCheck } from '@/lib/applicationReview';

/** "Before you approve" checklist, milestone 1 to 9. */
export function ApplicationReviewPanel({ checks }: { checks: ReviewCheck[] }) {
  const missing = missingRequired(checks);
  const milestones = Array.from(new Set(checks.map((c) => c.milestone))).sort((a, b) => a - b);
  return (
    <div className="rounded-lg border border-border p-4 space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-foreground">Before you approve</h4>
        <p className="text-xs text-muted-foreground mt-0.5">
          {missing.length === 0
            ? 'Every required item is present. Still check the licence on the official register.'
            : `${missing.length} required item${missing.length === 1 ? '' : 's'} missing. Approve stays off until they are added.`}
        </p>
      </div>
      {milestones.map((m) => (
        <div key={m}>
          <p className="text-xs font-medium text-foreground mb-1">
            Milestone {m} · {milestoneTitle(m)}
          </p>
          <ul className="space-y-1">
            {checks.filter((c) => c.milestone === m).map((c) => (
              <li key={c.id} className="flex items-center gap-2 text-sm">
                {c.passed ? (
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                ) : c.required ? (
                  <XCircle className="h-4 w-4 text-destructive shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <span className={c.passed ? 'text-foreground' : 'text-muted-foreground'}>{c.label}</span>
                <span className="text-xs text-muted-foreground">{c.required ? 'Required' : 'Advised'}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
