import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Brain, Users, HeartHandshake, Heart, CheckCircle2, Lock, ChevronRight, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TrackProgressBar } from './TrackProgressBar';
import { TrackIntro } from './TrackIntro';
import { OutcomeStatement } from './OutcomeStatement';
import { AdaptivePacingBanner } from './AdaptivePacingBanner';
import { TrackToolsSection } from './TrackToolsSection';
import type { Track, Module, TrackProgress } from './types';
import { useTranslation } from 'react-i18next';

const iconMap: Record<string, any> = {
  heart: Heart,
  brain: Brain,
  users: Users,
  'heart-handshake': HeartHandshake,
  'book-open': BookOpen,
};

interface TrackDetailViewProps {
  track: Track;
  modules: Module[];
  trackProgress: TrackProgress | null;
  progress: number;
  hasRiskFlag: boolean;
  isModuleCompleted: (moduleId: string) => boolean;
  onBack: () => void;
  onStartModule: (module: Module) => void;
}

// Check if track is the depression/low mood track
const isDepressionTrack = (trackName: string) => {
  return trackName.toLowerCase().includes('depression') || 
         trackName.toLowerCase().includes('low mood');
};

// Check if track is addiction-related
const isAddictionTrack = (trackName: string) => {
  return trackName.toLowerCase().includes('addiction') || 
         trackName.toLowerCase().includes('compulsive');
};

export function TrackDetailView({
  track,
  modules,
  trackProgress,
  progress,
  hasRiskFlag,
  isModuleCompleted,
  onBack,
  onStartModule,
}: TrackDetailViewProps) {
  const Icon = iconMap[track.icon] || BookOpen;
  
  const getOutcomePosition = (): 'start' | 'midpoint' | 'completion' | null => {
    if (progress === 0) return 'start';
    if (progress >= 40 && progress <= 60) return 'midpoint';
    if (progress === 100) return 'completion';
    return null;
  };

  const outcomePosition = getOutcomePosition();

  const { t } = useTranslation('tracks');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tracks
          </button>

          <div className="mb-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-bold text-foreground break-words">{track.name}</h1>
                <p className="text-muted-foreground text-sm">{modules.length} modules</p>
              </div>
            </div>
            <p className="text-muted-foreground mb-4">{track.description}</p>

            {/* Track Intro - "What this track helps with" */}
            {progress === 0 && (
              <div className="mb-4">
                <TrackIntro 
                  trackName={track.name}
                  outcomeStatement={track.track_outcome_statement}
                />
              </div>
            )}

            {/* Outcome statement at key positions (midpoint/completion) */}
            {track.track_outcome_statement && outcomePosition && outcomePosition !== 'start' && (
              <div className="mb-4">
                <OutcomeStatement 
                  statement={track.track_outcome_statement} 
                  position={outcomePosition}
                />
              </div>
            )}

            {/* Safety note for depression track */}
            {isDepressionTrack(track.name) && (
              <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-foreground font-medium">Important Safety Note</p>
                  <p className="text-sm text-muted-foreground">
                    If you are in crisis or thinking about self-harm, please use the{' '}
                    <Link to="/get-help" className="text-primary underline hover:no-underline">Get Help Now</Link>{' '}
                    page for immediate support.
                  </p>
                </div>
              </div>
            )}

            {/* Safety note for addiction track */}
            {isAddictionTrack(track.name) && (
              <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-foreground font-medium">Important Note</p>
                  <p className="text-sm text-muted-foreground">
                    This track supports self-help alongside recovery, not as a replacement for professional treatment. 
                    Some addictions require medical supervision for safe withdrawal. If you need specialised support, 
                    please seek help from a qualified provider or visit the{' '}
                    <Link to="/get-help" className="text-primary underline hover:no-underline">Get Help</Link> page.
                  </p>
                </div>
              </div>
            )}

            {/* Adaptive pacing banner */}
            {trackProgress?.pacing_mode && trackProgress.pacing_mode !== 'normal' && (
              <div className="mb-4">
                <AdaptivePacingBanner pacingMode={trackProgress.pacing_mode} />
              </div>
            )}

            <TrackProgressBar 
              progress={progress} 
              totalModules={modules.length}
              completedModules={modules.filter(m => isModuleCompleted(m.id)).length}
              showLabel
              size="md"
            />
          </div>

          {/* Track-specific tools section */}
          <TrackToolsSection trackName={track.name} />

          <div className="space-y-3">
            {modules.map((module, index) => {
              const completed = isModuleCompleted(module.id);
              const isLocked = hasRiskFlag;

              return (
                <Card 
                  key={module.id}
                  className={`cursor-pointer transition-all hover:shadow-medium animate-slide-up ${
                    completed ? 'bg-success/5 border-success/30' : ''
                  } ${isLocked ? 'opacity-50' : ''}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => !isLocked && onStartModule(module)}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      completed ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      {isLocked ? (
                        <Lock className="h-4 w-4" />
                      ) : completed ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <span className="font-semibold">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{module.title}</h3>
                      {module.time_anchor && module.time_anchor !== 'anytime' && (
                        <p className="text-xs text-muted-foreground capitalize">{module.time_anchor} anchor</p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
