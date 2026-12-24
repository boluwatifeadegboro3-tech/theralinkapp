import { useReading } from '@/hooks/useReading';
import { memo } from 'react';
import { BookOpen, Brain, Users, HeartHandshake, Heart, ChevronRight, Lock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { TrackProgressBar } from './TrackProgressBar';
import type { Track } from './types';
import { useTranslation } from 'react-i18next';

const iconMap: Record<string, any> = {
  heart: Heart,
  brain: Brain,
  users: Users,
  'heart-handshake': HeartHandshake,
  'book-open': BookOpen,
};

interface TrackListViewProps {
  tracks: Track[];
  getTrackProgress: (trackId: string) => number;
  getTrackModulesCount: (trackId: string) => number;
  hasRiskFlag: boolean;
  onSelectTrack: (track: Track) => void;
}

export const TrackListView = memo(function TrackListView({
  tracks,
  getTrackProgress,
  getTrackModulesCount,
  hasRiskFlag,
  onSelectTrack,
}: TrackListViewProps) {
  const { t } = useTranslation('tracks');
  const { read } = useReading();
  return (
    <div className="grid gap-4">
      {tracks.map((track, index) => {
        const progress = getTrackProgress(track.id);
        const Icon = iconMap[track.icon] || BookOpen;
        const moduleCount = getTrackModulesCount(track.id);

        return (
          <Card
            key={track.id}
            className={`cursor-pointer transition-all hover:shadow-medium animate-slide-up ${
              hasRiskFlag ? 'opacity-50 pointer-events-none' : ''
            }`}
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => !hasRiskFlag && onSelectTrack(track)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  {hasRiskFlag ? (
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <Icon className="h-6 w-6 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate mb-1">{read(track.name)}</CardTitle>
                  <CardDescription className="line-clamp-1">{read(track.description ?? '')}</CardDescription>
                  <div className="mt-2">
                    <TrackProgressBar progress={progress} size="sm" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-sm hidden sm:inline">{t('list.modules', { count: moduleCount })}</span>
                  <ChevronRight className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
});
