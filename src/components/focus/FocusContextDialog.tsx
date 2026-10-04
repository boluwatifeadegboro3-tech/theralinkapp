import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getItemLabel, type LifeExperienceGroup } from '@/lib/lifeExperiences';

export interface FocusContextQuestion {
  id: string;
  groupId: LifeExperienceGroup;
}

interface FocusContextDialogProps {
  open: boolean;
  queue: FocusContextQuestion[];
  onFinish: (answers: Record<string, string>) => void;
}

/**
 * Asks one short, skippable question per focus area that's too situational
 * for generic steps to fit (e.g. "a diagnosis" could mean almost anything) —
 * the answer is handed to Today's Focus so it can give specific steps
 * instead of guessing. Never a dead end: Skip always moves forward.
 */
export function FocusContextDialog({ open, queue, onFinish }: FocusContextDialogProps) {
  const { t } = useTranslation('dashboard');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (open) {
      setIndex(0);
      setAnswers({});
      setDraft('');
    }
  }, [open]);

  if (!open || queue.length === 0) return null;

  const current = queue[index];
  const isLast = index === queue.length - 1;
  const label = getItemLabel(t, current.groupId, current.id);
  const prompt = t(`focusContext.prompts.${current.groupId}`, { label });

  const advance = (answerText: string) => {
    const trimmed = answerText.trim().slice(0, 300);
    const next = trimmed ? { ...answers, [current.id]: trimmed } : answers;
    setDraft('');
    if (isLast) {
      onFinish(next);
    } else {
      setAnswers(next);
      setIndex((i) => i + 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onFinish(answers); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('focusContext.title')}</DialogTitle>
          <DialogDescription>{t('focusContext.subtitle')}</DialogDescription>
        </DialogHeader>

        <p className="text-sm font-medium text-foreground leading-relaxed">{prompt}</p>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value.slice(0, 300))}
          placeholder={t('focusContext.placeholder')}
          maxLength={300}
          rows={3}
          autoFocus
        />

        <DialogFooter className="flex-row items-center justify-between sm:justify-between gap-2">
          <Button type="button" variant="ghost" onClick={() => advance('')}>
            {t('focusContext.skip')}
          </Button>
          <Button type="button" onClick={() => advance(draft)}>
            {isLast ? t('focusContext.done') : t('focusContext.next')}
          </Button>
        </DialogFooter>

        <p className="text-xs text-muted-foreground text-center">
          {t('focusContext.progress', { current: index + 1, total: queue.length })}
        </p>
      </DialogContent>
    </Dialog>
  );
}
