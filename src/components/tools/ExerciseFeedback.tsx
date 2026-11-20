import { useState } from 'react';
import { ThumbsUp, Minus, ThumbsDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from 'react-i18next';

export type FeedbackResponse = 'yes' | 'somewhat' | 'no';

interface ExerciseFeedbackProps {
  onSubmit: (response: FeedbackResponse) => void;
  /** Optional follow-up note, sent separately after the vote. */
  onComment?: (response: FeedbackResponse, comment: string) => void;
}

/**
 * "Was this helpful?" strip. The vote is sent immediately; for Somewhat/No an
 * optional follow-up note can be written and is sent afterwards.
 */
export function ExerciseFeedback({ onSubmit, onComment }: ExerciseFeedbackProps) {
  const { t } = useTranslation('tools');
  const [submitted, setSubmitted] = useState<FeedbackResponse | null>(null);
  const [comment, setComment] = useState('');
  const [commentSent, setCommentSent] = useState(false);

  if (submitted) {
    const askMore = onComment && submitted !== 'yes' && !commentSent;
    const label = submitted === 'somewhat' ? 'What could be improved? (optional)' : 'What would you change? (optional)';
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground px-1">
          <Check className="h-4 w-4 text-primary" />
          {t('allToolsHub.feedback.thanks')}
        </div>
        {askMore && (
          <div className="space-y-2">
            <label htmlFor="exercise-feedback-note" className="text-sm text-foreground">{label}</label>
            <Textarea id="exercise-feedback-note" value={comment} maxLength={1000}
              onChange={(e) => setComment(e.target.value)} className="min-h-[80px]" />
            <Button size="sm" disabled={!comment.trim()}
              onClick={() => { onComment!(submitted, comment.trim()); setCommentSent(true); }}>
              Send note
            </Button>
          </div>
        )}
      </div>
    );
  }

  const submit = (response: FeedbackResponse) => {
    setSubmitted(response);
    onSubmit(response);
  };

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <span className="text-sm text-muted-foreground">{t('allToolsHub.feedback.question')}</span>
      <div className="flex gap-1.5">
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => submit('yes')}>
          <ThumbsUp className="h-3.5 w-3.5 text-success" />
          {t('allToolsHub.feedback.yes')}
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => submit('somewhat')}>
          <Minus className="h-3.5 w-3.5 text-muted-foreground" />
          {t('allToolsHub.feedback.somewhat')}
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => submit('no')}>
          <ThumbsDown className="h-3.5 w-3.5 text-muted-foreground" />
          {t('allToolsHub.feedback.no')}
        </Button>
      </div>
    </div>
  );
}
