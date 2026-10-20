import { useState } from 'react';
import { CheckCircle2, CircleAlert, Loader2, Sparkles, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import type { ReviewCheck } from '@/lib/applicationReview';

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

export function ApplicationReviewPanel({ applicationId, checks }: { applicationId: string; checks: ReviewCheck[] }) {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<AiReview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const missing = checks.filter((c) => c.required && !c.passed);

  const run = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.functions.invoke('review-therapist-application', {
      body: { applicationId, missing: missing.map((m) => m.label) },
    });
    setLoading(false);
    if (err || !data?.review) {
      let msg = 'The assistant could not review this application.';
      try { msg = (await (err as any)?.context?.json?.())?.error || data?.error || msg; } catch { /* keep */ }
      setError(msg);
      return;
    }
    setReview(data.review);
  };

  return (
    <div className="rounded-lg border border-border p-4 space-y-4 mb-3">
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-1">Before you approve</h4>
        <p className="text-xs text-muted-foreground mb-3">
          {missing.length === 0
            ? 'Every required item is in. Check the licence on the public register before approving.'
            : `${missing.length} required item${missing.length === 1 ? ' is' : 's are'} missing, so Approve is locked.`}
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {checks.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-sm">
              {c.passed ? (
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              ) : c.required ? (
                <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              ) : (
                <CircleAlert className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              )}
              <span className={c.passed ? 'text-foreground' : 'text-muted-foreground'}>
                {c.label}{!c.required && ' (advised)'}{c.detail && ` — ${c.detail}`}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Review assistant
          </span>
          <Button size="sm" variant="outline" onClick={run} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : review ? 'Check again' : 'Check this application'}
          </Button>
        </div>
        {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        {review && (
          <div className="mt-3 space-y-2 text-sm">
            <Badge variant={review.recommendation === 'approve' ? 'default' : review.recommendation === 'decline' ? 'destructive' : 'secondary'}>
              {REC_LABEL[review.recommendation]}
            </Badge>
            <p className="text-foreground">{review.summary}</p>
            {[['Concerns', review.concerns], ['Looks good', review.strengths], ['Ask the applicant', review.questions_for_applicant]].map(
              ([title, items]) => (items as string[]).length > 0 && (
                <div key={title as string}>
                  <p className="text-xs font-medium text-muted-foreground">{title as string}</p>
                  <ul className="list-disc pl-5 text-foreground">{(items as string[]).map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              ),
            )}
            <p className="text-xs text-muted-foreground">This is a suggestion only. You make the final decision.</p>
          </div>
        )}
      </div>
    </div>
  );
}
