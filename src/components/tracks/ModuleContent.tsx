import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { Sun, Clock, Moon, Zap, Volume2, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LessonCard } from './LessonCard';
import { LessonTryThis } from './LessonTryThis';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';
import type { TFunction } from 'i18next';
import { toLessonBlocks } from '@/lib/lessonText';

interface Exercise {
  name: string;
  purpose?: string;
  instructions: string[] | string;
}

interface Lesson {
  number: number;
  title: string;
  content: string;
  exercise?: Exercise | null;
}

interface Reference {
  citation: string;
  url?: string;
}

interface LessonsContent {
  format?: 'lessons';
  lessons: Lesson[];
  references: Reference[];
}


interface ModuleContentProps {
  /** "Why this happens" - educational explanation (legacy format) */
  whyThisHappens?: string;
  /** Today's action - MVA (legacy format) */
  todaysAction?: string;
  /** Low energy alternative - always shown when available */
  lowEnergyOption?: string;
  /** Time anchor for the action */
  timeAnchor?: string;
  /** Reports whether the reader is on the last lesson, and that lesson's exercise. */
  onLessonState?: (state: { isLast: boolean; exercise: Exercise | null; fallbackText: string }) => void;
  /** Page to open on, so a programme continues where the person stopped. */
  initialLessonIndex?: number;
  /** Reports each page change so the position can be saved. */
  onLessonIndexChange?: (index: number) => void;
  /** The course's English name, used to match something to try after each lesson. */
  courseName?: string;
}

export type { Exercise as LessonExercise };

const timeAnchorIcons: Record<string, typeof Sun> = {
  morning: Sun,
  midday: Clock,
  evening: Moon,
  anytime: Zap,
};

/**
 * Parse stored lesson content. Deliberately tolerant: lessons are authored in
 * slightly different shapes across tracks (content as a string or as an array of
 * paragraphs, missing lesson numbers, exercises without a purpose, or no
 * exercise at all). Anything that has a title and some body text is rendered as
 * a lesson so raw JSON can never leak into the page.
 */
function isLessonsContent(content: string, t: TFunction): LessonsContent | null {
  if (!content || !content.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(content) as { lessons?: unknown };
    if (!Array.isArray(parsed.lessons) || parsed.lessons.length === 0) return null;

    const toText = (value: unknown): string => {
      if (typeof value === 'string') return value;
      if (Array.isArray(value)) return value.map(toText).filter(Boolean).join('\n\n');
      return '';
    };

    const lessons: Lesson[] = [];
    (parsed.lessons as any[]).forEach((raw, index) => {
      if (!raw || typeof raw !== 'object') return;
      const title = typeof raw.title === 'string' ? raw.title : '';
      const body = toText(raw.content ?? raw.body ?? raw.text);
      if (!title && !body) return;

      const rawExercise = raw.exercise ?? raw.practice;
      let exercise: Exercise | null = null;
      if (rawExercise && typeof rawExercise === 'object' && typeof rawExercise.name === 'string') {
        const instructions = Array.isArray(rawExercise.instructions)
          ? rawExercise.instructions.map(toText).filter(Boolean)
          : toText(rawExercise.instructions);
        exercise = {
          name: rawExercise.name,
          purpose: typeof rawExercise.purpose === 'string' ? rawExercise.purpose : undefined,
          instructions,
        };
      }

      lessons.push({
        number: typeof raw.number === 'number' ? raw.number : index + 1,
        title: title || t('moduleContent.lessonFallbackTitle', { number: index + 1 }),
        content: body,
        exercise,
      });
    });

    const refsRaw = (parsed as { references?: unknown }).references;
    const references: Reference[] = Array.isArray(refsRaw)
      ? (refsRaw as any[])
          .filter((r) => r && typeof r.citation === 'string')
          .map((r) => ({ citation: r.citation, url: typeof r.url === 'string' && /^https:\/\//.test(r.url) ? r.url : undefined }))
      : [];
    return lessons.length > 0 ? { format: 'lessons', lessons, references } : null;
  } catch {
    return null;
  }
}


export function ModuleContent({
  whyThisHappens,
  todaysAction,
  lowEnergyOption,
  timeAnchor = 'anytime',
  onLessonState,
  initialLessonIndex = 0,
  onLessonIndexChange,
  courseName = '',
}: ModuleContentProps) {
  const { t } = useTranslation(['tracks', 'common']);
  const { read } = useReading();
  const parsedForState = whyThisHappens ? isLessonsContent(whyThisHappens, t) : null;
  const lessonCount = parsedForState?.lessons.length ?? 0;
  const [currentLessonIndex, setCurrentLessonIndex] = useState(() =>
    Math.max(0, Math.min(initialLessonIndex, Math.max(0, lessonCount - 1))),
  );
  useEffect(() => {
    onLessonIndexChange?.(currentLessonIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLessonIndex]);
  const stateExercise = parsedForState?.lessons[currentLessonIndex]?.exercise ?? null;
  const stateKey = `${lessonCount}:${currentLessonIndex}:${stateExercise?.name ?? ''}`;
  useEffect(() => {
    onLessonState?.({
      isLast: lessonCount === 0 || currentLessonIndex >= lessonCount - 1,
      exercise: stateExercise,
      fallbackText: todaysAction ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateKey, todaysAction]);
  const { play, pause, isPlaying, isLoading, error } = useElevenLabsAudio({ voiceId: 'laura' });
  const { toast } = useToast();

  const timeAnchorLabels: Record<string, string> = {
    morning: t('moduleContent.timeAnchor.morning'),
    midday: t('moduleContent.timeAnchor.midday'),
    evening: t('moduleContent.timeAnchor.evening'),
    anytime: t('moduleContent.timeAnchor.anytime'),
  };

  useEffect(() => {
    if (error) {
      toast({
        title: t('moduleContent.audioIssueTitle'),
        description: error,
        variant: "destructive"
      });
    }
  }, [error, toast, t]);

  // Check if whyThisHappens contains lessons format JSON
  const lessonsContent = whyThisHappens ? isLessonsContent(whyThisHappens, t) : null;

  // If lessons format, render the multi-lesson UI
  if (lessonsContent) {
    const { lessons, references } = lessonsContent;
    const currentLesson = lessons[currentLessonIndex];
    const totalLessons = lessons.length;

    const goToPrevious = () => {
      if (currentLessonIndex > 0) {
        setCurrentLessonIndex(currentLessonIndex - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    const goToNext = () => {
      if (currentLessonIndex < totalLessons - 1) {
        setCurrentLessonIndex(currentLessonIndex + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    return (
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{t('moduleContent.lessonProgress', { current: currentLessonIndex + 1, total: totalLessons })}</span>
          <div className="flex gap-1">
            {lessons.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentLessonIndex(idx);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-2 h-2 rounded-full transition-colors ${
                  idx === currentLessonIndex
                    ? 'bg-primary'
                    : idx < currentLessonIndex
                      ? 'bg-primary/50'
                      : 'bg-muted-foreground/30'
                }`}
                aria-label={t('moduleContent.goToLesson', { number: idx + 1 })}
              />
            ))}
          </div>
        </div>

        {/* Current lesson - key ensures remount on lesson change to stop audio */}
        <LessonCard
          key={currentLesson.number}
          number={currentLesson.number}
          title={currentLesson.title}
          content={currentLesson.content}
          exercise={currentLesson.exercise}
        />

        <LessonTryThis title={currentLesson.title} courseName={courseName} text={currentLesson.content} />

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            variant="ghost"
            onClick={goToPrevious}
            disabled={currentLessonIndex === 0}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('moduleContent.previous')}
          </Button>

          <Button
            variant="ghost"
            onClick={goToNext}
            disabled={currentLessonIndex === totalLessons - 1}
            className="gap-2"
          >
            {t('moduleContent.next')}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {references.length > 0 && (
          <details className="rounded-lg border border-border bg-muted/30 p-4 text-sm">
            <summary className="cursor-pointer font-medium text-foreground">
              {t('moduleContent.references', 'References and further reading')}
            </summary>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {references.map((r, i) => (
                <li key={i} className="leading-relaxed">
                  {r.url ? (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">
                      {r.citation}
                    </a>
                  ) : r.citation}
                </li>
              ))}
            </ul>
          </details>
        )}

        {/* Supportive closing */}
        <p className="text-center text-sm text-muted-foreground">
          {t('moduleContent.takeYourTime')}
        </p>
      </div>
    );
  }

  // Legacy format: Education + Solution structure
  const TimeIcon = timeAnchorIcons[timeAnchor] || Zap;

  // Safety net: never print raw stored data. If the text still looks like
  // structured content, pull out whatever readable prose it holds.
  const readableWhy = (() => {
    const raw = (whyThisHappens ?? '').trim();
    if (!raw.startsWith('{') && !raw.startsWith('[')) return raw;
    const prose = raw.match(/"(?:content|text|body)"\s*:\s*"([^"]{20,})"/)?.[1];
    return prose ? prose.replace(/\\n/g, '\n') : '';
  })();


  const getTextToRead = () => {
    return `${t('moduleContent.ttsWhyThisHappens')} ${toLessonBlocks(readableWhy).map((block) => (block.kind === 'paragraph' ? read(block.text) : block.items.map(read).join('. '))).join(' ')} ${t('moduleContent.ttsWhatToDo')} ${read(todaysAction ?? '')}. ${lowEnergyOption ? t('moduleContent.ttsLowEnergyPrefix', { option: read(lowEnergyOption) }) : ''}`;
  };

  const handleAudioToggle = async () => {
    if (isLoading) return;

    if (isPlaying) {
      pause();
    } else {
      // Always play current module text - play() checks cache internally
      play(getTextToRead());
    }
  };

  return (
    <div className="space-y-6">
      {/* Audio Read-Aloud Button */}
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleAudioToggle}
          disabled={isLoading}
          className="text-muted-foreground hover:text-primary"
        >
          {isLoading ? (
            <>
              <BrandLoader className="h-4 w-4 mr-1 animate-spin" />
              {t('common:actions.loading')}
            </>
          ) : isPlaying ? (
            <>
              <Pause className="h-4 w-4 mr-1" />
              {t('moduleContent.pause')}
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 mr-1" />
              {t('moduleContent.listen')}
            </>
          )}
        </Button>
      </div>

      {/* Section 1: Why this happens (Education) */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          {t('moduleContent.whyThisHappens')}
        </h3>
        <div className="max-w-prose space-y-4">
          {toLessonBlocks(readableWhy).map((block, idx) =>
            block.kind === 'paragraph' ? (
              <p key={idx} className="text-[15px] text-foreground leading-7">{read(block.text)}</p>
            ) : (
              <ul key={idx} className={`${block.ordered ? 'list-decimal' : 'list-disc'} pl-5 space-y-2 text-[15px] leading-7 text-foreground`}>
                {block.items.map((it, i) => <li key={i}>{read(it)}</li>)}
              </ul>
            ),
          )}
        </div>
      </section>

      {/* Section 2: What to do (Solution) */}
      {todaysAction?.trim() && (
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          {t('moduleContent.whatToDo')}
        </h3>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-4">
            {/* Time anchor badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TimeIcon className="h-3.5 w-3.5" />
              <span>{t('moduleContent.suggestedTime', { time: timeAnchorLabels[timeAnchor] || timeAnchorLabels.anytime })}</span>
              <span className="ml-auto">{t('moduleContent.estimatedDuration')}</span>
            </div>

            {/* Today's action */}
            <div className="flex items-start gap-3">
              <TheralinkMark className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">{t('moduleContent.todaysAction')}</p>
                <p className="text-sm text-foreground">{read(todaysAction)}</p>
              </div>
            </div>

            {/* Low energy option - always visible when available */}
            {lowEnergyOption && (
              <div className="p-3 bg-muted/50 border border-border rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  {t('moduleContent.lowEnergyPrefix')}
                </p>
                <p className="text-sm text-foreground">{read(lowEnergyOption)}</p>
              </div>
            )}

            {/* How this helps */}
            <div className="pt-2 border-t border-primary/10">
              <p className="text-xs text-muted-foreground italic">
                {t('moduleContent.buildingPattern')}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
      )}

      {/* Supportive closing */}
      <p className="text-center text-sm text-muted-foreground pt-2">
        {t('moduleContent.enoughForNow')}
      </p>
    </div>
  );
}
