import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FeatureInfo } from '@/components/ui/feature-info';
import { TrackProgressBar } from '@/components/tracks/TrackProgressBar';
import { useTranslation } from 'react-i18next';

interface ContinueTrackCardProps {
  trackName: string;
  trackId: string;
  currentModuleTitle: string;
  currentModuleIndex: number;
  currentModuleId: string;
  totalModules: number;
  progress: number;
}

export function ContinueTrackCard({
  trackName,
  trackId,
  currentModuleTitle,
  currentModuleIndex,
  currentModuleId,
  totalModules,
  progress,
}: ContinueTrackCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Continue Your Journey</span>
              <FeatureInfo info={t('continueTrack.info')} />
            </div>
            <h3 className="font-semibold text-foreground mb-1 truncate">{trackName}</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Up next: <span className="text-foreground">{currentModuleTitle}</span>
            </p>
            <div className="mb-4">
              <TrackProgressBar 
                progress={progress} 
                totalModules={totalModules}
                completedModules={currentModuleIndex - 1}
                showLabel
                size="sm"
              />
            </div>
            <Link to={`/tracks?trackId=${trackId}&moduleId=${currentModuleId}`}>
              <Button variant="hero" size="sm" className="w-full sm:w-auto">
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
