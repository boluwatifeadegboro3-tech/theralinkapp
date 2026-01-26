import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardIllustration } from './DashboardIllustration';
import { TrackRecommendations, type TrackRecommendation } from './TrackRecommendations';

interface Track {
  id: string;
  name: string;
}

interface GuidedTracksCardProps {
  isPremium: boolean;
  recommendations: TrackRecommendation[];
  tracks: Track[];
  hasRiskFlag: boolean;
}

export const GuidedTracksCard = memo(function GuidedTracksCard({ isPremium, recommendations, tracks, hasRiskFlag }: GuidedTracksCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <div 
      className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <DashboardIllustration 
        type="tracks" 
        size="lg"
        variant={isPremium ? 'primary' : 'muted'}
      />
      
      <h3 className="text-lg font-semibold mt-4 mb-1.5 text-foreground">
        {t('tracks.title')}
      </h3>
      
      <p className="text-sm text-muted-foreground mb-4 max-w-[220px]">
        {t('tracks.recommended')}
      </p>

      {isPremium ? (
        <>
          {recommendations.length > 0 && (
            <div className="w-full mb-4">
              <TrackRecommendations recommendations={recommendations} />
            </div>
          )}

          {recommendations.length === 0 && tracks.length > 0 && (
            <div className="space-y-1.5 mb-4 w-full">
              {tracks.slice(0, 2).map((track) => (
                <div key={track.id} className="flex items-center justify-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-foreground">{track.name}</span>
                </div>
              ))}
            </div>
          )}

          <Link to="/tracks" className="w-full max-w-[200px]">
            <Button variant="soft" className="w-full rounded-full" disabled={hasRiskFlag}>
              {t('tracks.viewAll')}
            </Button>
          </Link>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4 max-w-[200px]">
            Unlock structured learning paths designed by mental health experts.
          </p>
          <Link to="/profile" className="w-full max-w-[200px]">
            <Button variant="hero" size="sm" className="w-full rounded-full">
              <Crown className="w-4 h-4 mr-2" />
              Upgrade to Access
            </Button>
          </Link>
        </>
      )}
    </div>
  );
});
