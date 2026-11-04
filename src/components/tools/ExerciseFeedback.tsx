import { useState } from 'react';
import { ThumbsUp, Minus, ThumbsDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

export type FeedbackResponse = 'yes' | 'somewhat' | 'no';

interface ExerciseFeedbackProps {
  onSubmit: (response: FeedbackResponse) => void;
}

/**
 * Lightweight, non-blocking "Was this helpful?" strip for ad-hoc Toolkit
 * exercises, backed by module_feedback (same shape as Tracks' module
 * feedback, extended with a tool_type column). Unlike Tracks' ModuleFeedback,
 * this isn't gated on a detected completion step -- the Toolkit has no
 * generic signal for when a standalone exercise is "done", so it's always
 * available while the tool is open rather than guessing at one.
 */
export function ExerciseFeedback({ onSubmit }: ExerciseFeedbackProps) {
  const { t } = useTranslation('tools');
  const [submitted, setSubmitted] = useState<FeedbackResponse | null>(null);

  if (submitted) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground px-1">
        <Check className="h-4 w-4 text-primary" />
        {t('allToolsHub.feedback.thanks')}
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
          <Minus className="h-3.5 w-3.5 text-amber-500" />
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
