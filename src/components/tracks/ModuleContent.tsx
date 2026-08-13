import { useState, useEffect } from 'react';
import { Sparkles, Sun, Clock, Moon, Zap, Volume2, Pause, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LessonCard } from './LessonCard';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useToast } from '@/hooks/use-toast';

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

interface LessonsContent {
  format?: 'lessons';
  lessons: Lesson[];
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
}

const timeAnchorIcons: Record<string, typeof Sun> = {
  morning: Sun,
  midday: Clock,
  evening: Moon,
  anytime: Zap,
};

const timeAnchorLabels: Record<string, string> = {
  morning: 'Morning',
  midday: 'Midday',
  evening: 'Evening',
  anytime: 'Anytime',
};

/**
 * Parse stored lesson content. Deliberately tolerant: lessons are authored in
 * slightly different shapes across tracks (content as a string or as an array of
 * paragraphs, missing lesson numbers, exercises without a purpose, or no
 * exercise at all). Anything that has a title and some body text is rendered as
 * a lesson so raw JSON can never leak into the page.
 */
function isLessonsContent(content: string): LessonsContent | null {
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
        title: title || `Lesson ${index + 1}`,
        content: body,
        exercise,
      });
    });

    return lessons.length > 0 ? { format: 'lessons', lessons } : null;
  } catch {
    return null;
  }
}


export function ModuleContent({
  whyThisHappens,
  todaysAction,
  lowEnergyOption,
  timeAnchor = 'anytime',
}: ModuleContentProps) {
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const { play, pause, isPlaying, isLoading, error } = useElevenLabsAudio({ voiceId: 'laura' });
  const { toast } = useToast();

  useEffect(() => {
    if (error) {
      toast({
        title: "Audio playback issue",
        description: error,
        variant: "destructive"
      });
    }
  }, [error, toast]);

  // Check if whyThisHappens contains lessons format JSON
  const lessonsContent = whyThisHappens ? isLessonsContent(whyThisHappens) : null;

  // If lessons format, render the multi-lesson UI
  if (lessonsContent) {
    const { lessons } = lessonsContent;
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
          <span>Lesson {currentLessonIndex + 1} of {totalLessons}</span>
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
                aria-label={`Go to lesson ${idx + 1}`}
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

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            variant="ghost"
            onClick={goToPrevious}
            disabled={currentLessonIndex === 0}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <Button
            variant="ghost"
            onClick={goToNext}
            disabled={currentLessonIndex === totalLessons - 1}
            className="gap-2"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Supportive closing */}
        <p className="text-center text-sm text-muted-foreground">
          Take your time with each lesson.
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
    return `Why this happens. ${whyThisHappens}. What to do. ${todaysAction}. ${lowEnergyOption ? `If today feels heavy, this still counts: ${lowEnergyOption}` : ''}`;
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
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              Loading...
            </>
          ) : isPlaying ? (
            <>
              <Pause className="h-4 w-4 mr-1" />
              Pause
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 mr-1" />
              Listen
            </>
          )}
        </Button>
      </div>

      {/* Section 1: Why this happens (Education) */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          Why this happens
        </h3>
        <div className="prose prose-sm max-w-none">
          <p className="text-foreground leading-relaxed whitespace-pre-line">{readableWhy}</p>
        </div>
      </section>

      {/* Section 2: What to do (Solution) */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-primary uppercase tracking-wide">
          What to do
        </h3>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4 space-y-4">
            {/* Time anchor badge */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TimeIcon className="h-3.5 w-3.5" />
              <span>Suggested time: {timeAnchorLabels[timeAnchor] || 'Anytime'}</span>
              <span className="ml-auto">~5 min</span>
            </div>
            
            {/* Today's action */}
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground text-sm mb-1">Today's action</p>
                <p className="text-sm text-foreground">{todaysAction}</p>
              </div>
            </div>

            {/* Low energy option - always visible when available */}
            {lowEnergyOption && (
              <div className="p-3 bg-muted/50 border border-border rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">
                  If today feels heavy, this still counts:
                </p>
                <p className="text-sm text-foreground">{lowEnergyOption}</p>
              </div>
            )}

            {/* How this helps */}
            <div className="pt-2 border-t border-primary/10">
              <p className="text-xs text-muted-foreground italic">
                Each time you practice this, you're building a pattern your mind can rely on.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Supportive closing */}
      <p className="text-center text-sm text-muted-foreground pt-2">
        This is enough for now.
      </p>
    </div>
  );
}
