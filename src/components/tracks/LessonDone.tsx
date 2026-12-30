import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { courseArea } from '@/config/courseAreas';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';

export type LessonAnswer = 'yes' | 'somewhat' | 'no';
const ANSWERS: LessonAnswer[] = ['yes', 'somewhat', 'no'];

interface LessonDoneProps {
  courseName: string;
  /** The place in the course of the lesson just finished, and of the one that comes next. */
  number: number;
  nextNumber: number;
  /** Rejects when the answer could not be saved. */
  onAnswer: (answer: LessonAnswer) => Promise<void>;
  onNext: () => void;
  onStop: () => void;
  onBack: () => void;
}

/** After a lesson: it is done, did it help, and the way on. Answering is never needed to go on. */
export function LessonDone({ courseName, number, nextNumber, onAnswer, onNext, onStop, onBack }: LessonDoneProps) {
  const { t } = useTranslation('tracks');
  const say = useSay();
  useBackOverride(onBack);
  const heading = useRef<HTMLHeadingElement>(null);
  const saving = useRef(false);
  const [answer, setAnswer] = useState<LessonAnswer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  const choose = async (value: LessonAnswer) => {
    if (saving.current || answer) return;
    saving.current = true;
    setAnswer(value);
    setFailed(false);
    try {
      await onAnswer(value);
    } catch {
      setAnswer(null);
      setFailed(true);
    } finally {
      saving.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DesktopShell>
        <main className="px-5">
          <div>
            <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col pb-8 pt-10 md:min-h-[calc(100dvh-6rem)]">
              <div className="flex flex-1 flex-col justify-center py-8 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest text-background">
                  <Check className="h-8 w-8" aria-hidden="true" />
                </span>
                <h1 ref={heading} tabIndex={-1} className="mt-6 font-display text-[30px] leading-tight tracking-tight text-foreground outline-none">
                  {say('Lesson {{number}} is done', { number })}
                </h1>

                <h2 id="lesson-helped" className="mt-8 font-sans text-[17px] font-normal leading-6 text-muted-foreground">{t('moduleFeedback.question')}</h2>
                <div role="group" aria-labelledby="lesson-helped" className="mt-3.5 flex gap-2">
                  {ANSWERS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={answer === value}
                      disabled={answer !== null && answer !== value}
                      onClick={() => { void choose(value); }}
                      className={cn(
                        'min-h-[52px] min-w-0 flex-1 break-words rounded-full border px-2 py-2 text-base font-semibold leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        answer === value ? 'border-forest bg-forest text-background' : 'border-card-border bg-card text-foreground hover:bg-muted/60 disabled:opacity-60 disabled:hover:bg-card',
                      )}
                    >
                      {t(`moduleFeedback.${value}`)}
                    </button>
                  ))}
                </div>
                <div className="min-h-[24px] pt-4 text-[15px] leading-6 text-muted-foreground">
                  <p role="status">
                    {answer === 'no'
                      ? say('Thank you for saying so. Doing something may suit you better than reading.')
                      : answer ? t('feedback.thankYou') : ''}
                  </p>
                  {failed && <p role="alert" className="text-destructive">{t('page.saveFeedbackError')}</p>}
                  {answer === 'no' && (
                    <Link
                      to={`/library?area=${courseArea(courseName)}&part=exercises`}
                      className="mt-1 inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-base font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {say('Exercises for this course')}
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>

              <Button className="h-auto min-h-[52px] w-full whitespace-normal rounded-full px-6 py-3 text-base" onClick={onNext}>
                {say('Carry on with lesson {{number}}', { number: nextNumber })}
              </Button>
              <Button variant="ghost" className="mt-2 h-auto min-h-[48px] w-full whitespace-normal rounded-full text-base text-forest" onClick={onStop}>
                {say("That's enough for today")}
              </Button>
            </div>
          </div>
        </main>
      </DesktopShell>
    </div>
  );
}
