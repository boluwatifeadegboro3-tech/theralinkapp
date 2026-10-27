import { useState } from 'react';
import { CheckCircle2, Circle, Sparkles, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { milestoneTitle, missingRequired, type ReviewCheck } from '@/lib/applicationReview';

interface AiReview {
  recommendation: 'approve' | 'request_changes' | 'decline';
  summary: string;
  concerns: string[];
  strengths: string[];
  questions_for_applicant: string[];
}

const REC_LABEL: Record<AiReview['recommendation'], string> = {
  approve: 'Suggests approving',
  request_changes: 'Suggests asking for changes',
  decline: 'Suggests declining',
};

/** "Before you approve" checklist, milestone 1 to 9, plus an optional AI second opinion. */
export function ApplicationReviewPanel({ applicationId, checks }: { applicationId: string; checks: ReviewCheck[] }) {
  const missing = missingRequired(checks);
  const milestones = Array.from(new Set(checks.map((c) => c.milestone))).sort((a, b) => a - b);

  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<AiReview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runAiReview = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.functions.invoke('review-therapist-application', {
      body: { applicationId, missing: missing.map((m) => m.label) },
    });
    setLoading(false);
    if (err || !data?.review) {
      let msg = 'The assistant could not review this application.';
      try { msg = (await (err as any)?.context?.json?.())?.error || data?.error || msg; } catch { /* keep default */ }
      setError(msg);
      return;
    }
    setReview(data.review);
  };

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

      <div className="border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Review assistant
          </span>
          <Button size="sm" variant="outline" onClick={runAiReview} disabled={loading}>
            {loading ? <BrandLoader size="sm" /> : review ? 'Check again' : 'Check this application'}
          </Button>
        </div>
        {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        {review && (
          <div className="mt-3 space-y-2 text-sm">
            <Badge variant={review.recommendation === 'approve' ? 'default' : review.recommendation === 'decline' ? 'destructive' : 'secondary'}>
              {REC_LABEL[review.recommendation]}
            </Badge>
            <p className="text-foreground">{review.summary}</p>
            {([
              ['Concerns', review.concerns],
              ['Looks good', review.strengths],
              ['Ask the applicant', review.questions_for_applicant],
            ] as const).map(
              ([title, items]) => items.length > 0 && (
                <div key={title}>
                  <p className="text-xs font-medium text-muted-foreground">{title}</p>
                  <ul className="list-disc pl-5 text-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              ),
            )}
            <p className="text-xs text-muted-foreground">This is a suggestion only. You make the final decision.</p>
          </div>
        )}
        {missing.length > 0 && !review && (
          <p className="text-xs text-muted-foreground mt-2">
            {missing.length} required item{missing.length === 1 ? ' is' : 's are'} still missing, so the assistant will suggest changes rather than approval.
          </p>
        )}
      </div>
    </div>
  );
}
