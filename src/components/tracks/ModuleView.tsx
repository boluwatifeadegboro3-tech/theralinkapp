import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ModuleContent } from './ModuleContent';
import { AdaptivePacingBanner } from './AdaptivePacingBanner';
import { PastSuccessRecall } from './PastSuccessRecall';
import { TimeAnchorBadge } from './TimeAnchorBadge';
import { BookmarkButton } from './BookmarkButton';
import type { Track, Module, TrackProgress } from './types';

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
  onSilentTimer: () => void;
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
  const currentIndex = trackModules.findIndex((m) => m.id === module.id);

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
          Back to {track.name}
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
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{track.name}</span>
                <span>•</span>
                <span>Module {currentIndex + 1} of {trackModules.length}</span>
              </div>
              <div className="flex items-center gap-2">
                {module.time_anchor && (
                  <TimeAnchorBadge anchor={module.time_anchor} />
                )}
                <BookmarkButton
                  moduleId={module.id}
                  isBookmarked={bookmarkedModules.has(module.id)}
                  onToggle={onBookmarkToggle}
                />
              </div>
            </div>
            <CardTitle className="text-2xl">{module.title}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Education + Solution module content structure */}
            <ModuleContent
              whyThisHappens={whyThisHappens}
              todaysAction={todaysAction}
              lowEnergyOption={lowEnergyOption}
              timeAnchor={module.time_anchor}
            />

            {/* Silent support timer button */}
            {module.supports_silent_mode && (
              <Button
                variant="outline"
                className="w-full mt-6 gap-2"
                onClick={onSilentTimer}
              >
                <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
                Practice with Guidance (2 min)
              </Button>
            )}

            <div className="mt-6">
              {isCompleted ? (
                <div className="flex items-center gap-2 text-success justify-center">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Completed</span>
                </div>
              ) : (
                <Button 
                  variant="hero" 
                  className="w-full"
                  onClick={onComplete}
                  disabled={hasRiskFlag}
                >
                  Mark as Complete
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
