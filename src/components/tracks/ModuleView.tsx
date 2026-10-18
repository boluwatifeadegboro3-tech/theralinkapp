import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ModuleContent, type LessonExercise } from './ModuleContent';
import { AdaptivePacingBanner } from './AdaptivePacingBanner';
import { PastSuccessRecall } from './PastSuccessRecall';
import { TimeAnchorBadge } from './TimeAnchorBadge';
import { BookmarkButton } from './BookmarkButton';
import type { Track, Module, TrackProgress } from './types';
import { useTranslation } from 'react-i18next';

interface ModuleViewProps {
  track: Track;
  module: Module;
  trackModules: Module[];
  trackProgress: TrackProgress | null;
  helpfulActions: string[];
  bookmarkedModules: Set<string>;
  hasRiskFlag: boolean;
  isCompleted: boolean;
  onBack: () => void;
  onComplete: () => void;
  onSilentTimer: (exercise?: LessonExercise) => void;
  onBookmarkToggle: (isBookmarked: boolean) => void;
}

export function ModuleView({
  track,
  module,
  trackModules,
  trackProgress,
  helpfulActions,
  bookmarkedModules,
  hasRiskFlag,
  isCompleted,
  onBack,
  onComplete,
  onSilentTimer,
  onBookmarkToggle,
}: ModuleViewProps) {
  const { t } = useTranslation('tracks');
  const currentIndex = trackModules.findIndex((m) => m.id === module.id);
  const [lessonState, setLessonState] = useState<{ isLast: boolean; exercise: LessonExercise | null; fallbackText: string }>({ isLast: false, exercise: null, fallbackText: '' });

  // Education + Solution structure
  const whyThisHappens = module.content_text || '';
  const todaysAction = module.minimum_viable_action || '';
  const lowEnergyOption = module.low_energy_option;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('moduleView.backToTrack', { trackName: track.name })}
        </button>

        {/* Adaptive pacing banner */}
        {trackProgress?.pacing_mode && trackProgress.pacing_mode !== 'normal' && (
          <div className="mb-4">
            <AdaptivePacingBanner pacingMode={trackProgress.pacing_mode} />
          </div>
        )}

        {/* Past success recall for returning users */}
        {helpfulActions.length > 0 && currentIndex === 0 && (
          <div className="mb-4">
            <PastSuccessRecall actions={helpfulActions} />
          </div>
        )}

        <Card className="animate-scale-in">
          <CardHeader className="space-y-3">
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {t('moduleView.trackLessonProgress', { trackName: track.name, current: currentIndex + 1, total: trackModules.length })}
            </p>
            <CardTitle className="text-2xl leading-snug">{module.title}</CardTitle>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {module.time_anchor && <TimeAnchorBadge anchor={module.time_anchor} />}
              <BookmarkButton
                moduleId={module.id}
                isBookmarked={bookmarkedModules.has(module.id)}
                onToggle={onBookmarkToggle}
              />
            </div>
          </CardHeader>
          <CardContent>
            {/* Education + Solution module content structure */}
            <ModuleContent key={module.id}
              whyThisHappens={whyThisHappens}
              todaysAction={todaysAction}
              lowEnergyOption={lowEnergyOption}
              timeAnchor={module.time_anchor}
              onLessonState={setLessonState}
            />

            {/* Practice appears only once every lesson has been read */}
            {lessonState.isLast && (lessonState.exercise || module.supports_silent_mode) && (
              <Button
                variant="outline"
                className="w-full mt-6 gap-2"
                onClick={() => onSilentTimer(lessonState.exercise ?? undefined)}
              >
                <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
                {lessonState.exercise
                  ? `${t('moduleView.practiceWithGuidance')}: ${lessonState.exercise.name}`
                  : t('moduleView.practiceWithGuidance')}
              </Button>
            )}

            <div className="mt-6">
              {isCompleted ? (
                <div className="flex items-center gap-2 text-success justify-center">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">{t('moduleView.completed')}</span>
                </div>
              ) : lessonState.isLast ? (
                <Button
                  variant="hero"
                  className="w-full"
                  onClick={onComplete}
                  disabled={hasRiskFlag}
                >
                  {t('moduleView.completeAndContinue', 'Complete module and continue')}
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              ) : (
                <p className="text-center text-xs text-muted-foreground">
                  {t('moduleView.finishLessonsFirst', 'Read every lesson to finish this module.')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
