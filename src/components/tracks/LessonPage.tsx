import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronDown, Pause, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmergencyNumber } from '@/components/help/EmergencyNumber';
import { BrandLoader } from '@/components/BrandLoader';
import { ReadingNotice } from '@/components/library/ReadingNotice';
import { useShellBackBar } from '@/components/layout/shellContext';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useToast } from '@/hooks/use-toast';
import { useReading } from '@/hooks/useReading';
import { mentionsEmergency } from '@/lib/emergencyWords';
import { toLessonBlocks } from '@/lib/lessonText';
import type { LessonPage as Page } from '@/lib/lessonPages';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import { PracticeSteps } from './PracticeSteps';

export const roundButton = 'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-card-border bg-card text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

interface LessonPageProps {
  page: Page;
  /** Shown when the page has no title of its own. */
  lessonTitle: string;
  index: number;
  total: number;
  /** "Lesson 1 of 4", above the title. */
  place: string;
  bookmark: ReactNode;
  /** Words the voice reads after the page, such as the action beside an older lesson. */
  alsoSpoken?: string;
  /** The person moved here from another page, so the title takes the focus. */
  moved: boolean;
  onBack: () => void;
  onGoTo: (index: number) => void;
  /** What stands under the words: the button that goes on, and the sources. */
  children: ReactNode;
}

/** One page of a lesson: its words, and the exercise folded until someone wants it. */
export function LessonPage({ page, lessonTitle, index, total, place, bookmark, alsoSpoken = '', moved, onBack, onGoTo, children }: LessonPageProps) {
  const { t } = useTranslation(['tracks', 'common']);
  const say = useSay();
  const { read } = useReading();
  const { toast } = useToast();
  const inShell = useShellBackBar();
  const { play, pause, isPlaying, isLoading, error } = useElevenLabsAudio({ voiceId: 'laura' });
  const heading = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!moved) return;
    heading.current?.focus({ preventScroll: true });
  }, [moved]);

  useEffect(() => {
    if (error) toast({ title: t('lessonCard.audioIssueTitle'), description: error, variant: 'destructive' });
  }, [error, toast, t]);

  const title = read(page.title || lessonTitle);
  const blocks = toLessonBlocks(page.content);
  // The person's own number stands under the first words that tell them to call it.
  const callAt = blocks.findIndex(mentionsEmergency);
  const { exercise } = page;
  const hasExercise = !!exercise && (exercise.steps.length > 0 || !!exercise.purpose);

  const spoken = () => {
    const words = blocks.map((b) => (b.kind === 'paragraph' ? read(b.text) : b.items.map(read).join('. '))).join('\n\n');
    return t('lessonCard.ttsLessonIntro', { number: page.number, title, content: words })
      + (exercise
        ? t('lessonCard.ttsExercisePrefix', { name: read(exercise.name) })
          + (exercise.purpose ? t('lessonCard.ttsPurposePrefix', { purpose: read(exercise.purpose) }) : '')
          + exercise.steps.map(read).join('. ')
        : '') + alsoSpoken;
  };

  return (
    <article>
      <div className="flex items-center gap-2.5">
        <button type="button" onClick={onBack} aria-label={t('common:actions.back')} className={cn(roundButton, inShell && 'md:hidden')}>
          <ArrowLeft className="h-[18px] w-[18px] rtl:rotate-180" aria-hidden="true" />
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => { if (isPlaying) pause(); else void play(spoken()); }}
          disabled={isLoading}
          aria-label={isLoading ? t('lessonCard.ariaLoadingAudio') : isPlaying ? t('lessonCard.ariaPauseAudio') : t('lessonCard.ariaPlayAudio')}
          className={roundButton}
        >
          {isLoading ? <BrandLoader className="h-[18px] w-[18px]" /> : isPlaying ? <Pause className="h-[18px] w-[18px]" aria-hidden="true" /> : <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />}
        </button>
        {bookmark}
      </div>

      {total > 1 && (
        <ol className="mt-2 flex gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className="flex-1">
              <button
                type="button"
                onClick={() => onGoTo(i)}
                aria-label={say('Page {{number}}', { number: i + 1 })}
                aria-current={i === index ? 'step' : undefined}
                className="group flex h-7 w-full items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn('h-1 w-full rounded-full transition-colors', i <= index ? 'bg-forest' : 'bg-muted-foreground/25 group-hover:bg-muted-foreground/50')} />
              </button>
            </li>
          ))}
        </ol>
      )}

      <p className="mt-4 text-sm leading-5 text-muted-foreground">{place}{page.title && page.title !== lessonTitle ? ` · ${read(lessonTitle)}` : ''}</p>
      <h1 ref={heading} tabIndex={-1} className="mt-1.5 break-words font-display text-[30px] leading-[1.15] tracking-tight text-foreground outline-none">{title}</h1>
      <ReadingNotice className="mt-4" />

      <div className="mt-4 space-y-4 text-[17px] leading-[1.65] text-foreground/90">
        {blocks.map((block, i) => {
          const List = block.kind === 'list' && block.ordered ? 'ol' : 'ul';
          return (
            <Fragment key={i}>
              {block.kind === 'paragraph'
                ? <p>{read(block.text)}</p>
                : <List className={cn('space-y-2 ps-5', block.ordered ? 'list-decimal' : 'list-disc')}>{block.items.map((it, j) => <li key={j}>{read(it)}</li>)}</List>}
              {i === callAt && <EmergencyNumber block={block} />}
            </Fragment>
          );
        })}
      </div>

      {hasExercise && (
        <section className="mt-7 rounded-[22px] border border-card-border bg-card px-[18px]">
          <h2>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="lesson-exercise" className="flex w-full items-center gap-3 rounded-[22px] py-[18px] text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-sm font-normal leading-5 text-muted-foreground">{say('Try it, if you like')}</span>
                <span className="mt-0.5 block font-display text-[21px] leading-tight text-foreground">{read(exercise.name)}</span>
              </span>
              <ChevronDown className={cn('h-5 w-5 shrink-0 text-forest transition-transform', open && 'rotate-180')} aria-hidden="true" />
            </button>
          </h2>
          <div id="lesson-exercise" hidden={!open} className="unfold pb-3">
            {exercise.purpose && <p className="pb-3.5 text-[15px] leading-6 text-muted-foreground">{read(exercise.purpose)}</p>}
            <PracticeSteps steps={exercise.steps.map(read)} storageKey={`theralink:lesson-steps:${page.title}:${exercise.name}`} />
          </div>
        </section>
      )}
      {children}
    </article>
  );
}
