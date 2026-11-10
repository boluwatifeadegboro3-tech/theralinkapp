import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, CheckCircle2, Circle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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

/** "Before you approve" checklist, milestone 1 to 9, plus an optional AI second opinion. */
export function ApplicationReviewPanel({ applicationId, checks }: { applicationId: string; checks: ReviewCheck[] }) {
  const { t } = useTranslation('admin');
  const missing = missingRequired(checks);
  const milestones = Array.from(new Set(checks.map((c) => c.milestone))).sort((a, b) => a - b);

  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<AiReview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const REC_LABEL: Record<AiReview['recommendation'], string> = {
    approve: t('applicationReviewPanel.recommendation.approve'),
    request_changes: t('applicationReviewPanel.recommendation.request_changes'),
    decline: t('applicationReviewPanel.recommendation.decline'),
  };

  const runAiReview = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase.functions.invoke('review-therapist-application', {
      body: { applicationId, missing: missing.map((m) => m.label) },
    });
    setLoading(false);
    if (err || !data?.review) {
      let msg = t('applicationReviewPanel.couldNotReview');
      try { msg = (await (err as any)?.context?.json?.())?.error || data?.error || msg; } catch { /* keep default */ }
      setError(msg);
      return;
    }
    setReview(data.review);
  };

  return (
    <Card>
    <CardContent className="p-4 space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-foreground">{t('applicationReviewPanel.beforeYouApprove')}</h4>
        <p className="text-xs text-muted-foreground mt-0.5">
          {missing.length === 0
            ? t('applicationReviewPanel.allRequiredPresent')
            : t('applicationReviewPanel.missingRequired', { count: missing.length })}
        </p>
      </div>
      {milestones.map((m) => (
        <div key={m}>
          <p className="text-xs font-medium text-foreground mb-1">
            {t('applicationReviewPanel.milestoneLabel', { number: m, title: milestoneTitle(m) })}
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
                <span className="text-xs text-muted-foreground">{c.required ? t('applicationReviewPanel.required') : t('applicationReviewPanel.advised')}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" /> {t('applicationReviewPanel.reviewAssistant')}
          </span>
          <Button size="sm" variant="outline" onClick={runAiReview} disabled={loading}>
            {loading ? <BrandLoader size="sm" /> : review ? t('applicationReviewPanel.checkAgain') : t('applicationReviewPanel.checkThisApplication')}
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
              [t('applicationReviewPanel.concerns'), review.concerns],
              [t('applicationReviewPanel.looksGood'), review.strengths],
              [t('applicationReviewPanel.askTheApplicant'), review.questions_for_applicant],
            ] as const).map(
              ([title, items]) => items.length > 0 && (
                <div key={title}>
                  <p className="text-xs font-medium text-muted-foreground">{title}</p>
                  <ul className="list-disc pl-5 text-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              ),
            )}
            <p className="text-xs text-muted-foreground">{t('applicationReviewPanel.suggestionOnly')}</p>
          </div>
        )}
        {missing.length > 0 && !review && (
          <p className="text-xs text-muted-foreground mt-2">
            {t('applicationReviewPanel.stillMissing', { count: missing.length })}
          </p>
        )}
      </div>
    </CardContent>
    </Card>
  );
}
