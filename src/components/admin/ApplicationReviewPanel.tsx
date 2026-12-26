import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { missingRequired, type ReviewCheck } from '@/lib/applicationReview';

interface AiReview {
  recommendation: 'approve' | 'request_changes' | 'decline';
  summary: string;
  concerns: string[];
  strengths: string[];
  questions_for_applicant: string[];
}

/** An optional AI second opinion. The admin always decides. */
export function ApplicationReviewPanel({ applicationId, checks }: { applicationId: string; checks: ReviewCheck[] }) {
  const { t } = useTranslation('admin');
  const missing = missingRequired(checks);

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
    <div className="rounded-[22px] border border-card-border bg-card px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[16px] font-semibold text-foreground">{t('applicationReviewPanel.reviewAssistant')}</span>
        <Button size="sm" variant="outline" className="rounded-full" onClick={runAiReview} disabled={loading}>
          {loading ? <BrandLoader size="sm" /> : review ? t('applicationReviewPanel.checkAgain') : t('applicationReviewPanel.checkThisApplication')}
        </Button>
      </div>
      {error && <p role="alert" className="mt-3 text-[15px] text-destructive">{error}</p>}
      {review && (
        <div className="mt-4 space-y-4 text-[15px]">
          <p className="font-semibold text-foreground">{REC_LABEL[review.recommendation]}</p>
          <p className="text-foreground">{review.summary}</p>
          {([
            [t('applicationReviewPanel.concerns'), review.concerns],
            [t('applicationReviewPanel.looksGood'), review.strengths],
            [t('applicationReviewPanel.askTheApplicant'), review.questions_for_applicant],
          ] as const).map(([title, items]) => items.length > 0 && (
            <div key={title}>
              <p className="text-muted-foreground">{title}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
          <p className="text-[14px] text-muted-foreground">{t('applicationReviewPanel.suggestionOnly')}</p>
        </div>
      )}
    </div>
  );
}
