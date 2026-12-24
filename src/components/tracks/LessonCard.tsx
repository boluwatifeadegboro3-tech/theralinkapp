import { BrandLoader } from '@/components/BrandLoader';
import { useEffect } from 'react';
import { Volume2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';
import { toLessonBlocks } from '@/lib/lessonText';
import { PracticeSteps } from './PracticeSteps';

interface Exercise {
  name: string;
  purpose?: string;
  instructions: string[] | string;
}

interface LessonCardProps {
  number: number;
  title: string;
  content: string;
  /** Some lessons are prose only — the exercise box is skipped when absent. */
  exercise?: Exercise | null;
}

export function LessonCard({ number, title: englishTitle, content, exercise }: LessonCardProps) {
  const { read } = useReading();
  const title = read(englishTitle);
  const { play, pause, replayFromCache, isPlaying, isLoading, error, hasCache } = useElevenLabsAudio({ voiceId: 'laura' });
  const { toast } = useToast();
  const { t } = useTranslation('tracks');

  useEffect(() => {
    if (error) {
      toast({
        title: t('lessonCard.audioIssueTitle'),
        description: error,
        variant: "destructive"
      });
    }
  }, [error, toast, t]);

  // Normalize instructions to array
  const normalizedInstructions = Array.isArray(exercise?.instructions)
    ? exercise?.instructions as string[]
    : typeof exercise?.instructions === 'string'
      ? exercise.instructions.split(/\\n|\n/).filter(line => line.trim())
      : [];

  // Split content into paragraphs - handle non-string content
  const contentStr = typeof content === 'string' ? content : String(content || '');
  const blocks = toLessonBlocks(contentStr);

  const getTextToRead = () => {
    const spoken = blocks.map((block) => (block.kind === 'paragraph' ? read(block.text) : block.items.map(read).join('. '))).join('\n\n');
    const exerciseText = exercise
      ? t('lessonCard.ttsExercisePrefix', { name: read(exercise.name) }) +
        (exercise.purpose ? t('lessonCard.ttsPurposePrefix', { purpose: read(exercise.purpose) }) : '') +
        normalizedInstructions.map(read).join('. ')
      : '';
    return t('lessonCard.ttsLessonIntro', { number, title, content: spoken }) + exerciseText;
  };


  const handleAudioToggle = async () => {
    if (isLoading) return;

    if (isPlaying) {
      pause();
    } else {
      // Always play current lesson text - play() checks cache internally
      play(getTextToRead());
    }
  };

  return (
    <article className="space-y-6" aria-labelledby={`lesson-${number}-title`}>
      {/* Lesson Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div 
            className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold"
            aria-hidden="true"
          >
            {number}
          </div>
          <h3 id={`lesson-${number}-title`} className="text-lg font-semibold text-foreground leading-tight pt-1">
            <span className="sr-only">{t('lessonCard.srLessonNumber', { number })}</span>{title}
          </h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleAudioToggle}
          disabled={isLoading}
          className="text-muted-foreground hover:text-primary shrink-0"
          aria-label={isLoading ? t('lessonCard.ariaLoadingAudio') : isPlaying ? t('lessonCard.ariaPauseAudio') : t('lessonCard.ariaPlayAudio')}
          aria-pressed={isPlaying}
        >
          {isLoading ? (
            <BrandLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </div>

      {/* Lesson Content */}
      <div className="max-w-prose space-y-4 sm:pl-11">
        {blocks.map((block, idx) =>
          block.kind === 'paragraph' ? (
            <p key={idx} className="text-[15px] text-foreground leading-7">{read(block.text)}</p>
          ) : block.ordered ? (
            <ol key={idx} className="list-decimal pl-5 space-y-2 text-[15px] leading-7 text-foreground">
              {block.items.map((it, i) => <li key={i}>{read(it)}</li>)}
            </ol>
          ) : (
            <ul key={idx} className="list-disc pl-5 space-y-2 text-[15px] leading-7 text-foreground">
              {block.items.map((it, i) => <li key={i}>{read(it)}</li>)}
            </ul>
          ),
        )}
      </div>

      {/* Exercise Box */}
      {exercise && (
        <Card className="sm:ml-11 bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                {t('lessonCard.exerciseLabel')}
              </span>
              <span className="text-sm font-medium text-foreground">
                {read(exercise.name)}
              </span>
            </div>

            {exercise.purpose && (
              <p className="text-sm text-muted-foreground italic">
                {t('lessonCard.purposeLabel', { purpose: read(exercise.purpose) })}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{t('lessonCard.optionalPractice', { defaultValue: 'Optional practice' })}</p>

            {normalizedInstructions.length > 0 && (
              <PracticeSteps steps={normalizedInstructions.map(read)} storageKey={`theralink:lesson-steps:${englishTitle}:${exercise.name}`} />
            )}
          </CardContent>
        </Card>
      )}

    </article>
  );
}
