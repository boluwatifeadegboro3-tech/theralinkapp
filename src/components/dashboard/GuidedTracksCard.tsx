import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Lock, Crown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrackRecommendations, type TrackRecommendation } from './TrackRecommendations';
import { FeatureInfo } from '@/components/ui/feature-info';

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
    <Card className={!isPremium ? 'relative overflow-hidden' : ''}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          {t('tracks.title')}
          <FeatureInfo info={t('featureInfo.tracks')} />
          {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
        </CardTitle>
        <CardDescription>{t('tracks.recommended')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPremium ? (
          <>
            {recommendations.length > 0 && (
              <TrackRecommendations recommendations={recommendations} />
            )}

            {recommendations.length === 0 && (
              <div className="space-y-2 mb-4">
                {tracks.slice(0, 2).map((track) => (
                  <div key={track.id} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-foreground">{track.name}</span>
                  </div>
                ))}
              </div>
            )}

            <Link to="/tracks">
              <Button variant="soft" className="w-full" disabled={hasRiskFlag}>
                {t('tracks.viewAll')}
              </Button>
            </Link>
          </>
        ) : (
          <div className="text-center py-2">
            <p className="text-sm text-muted-foreground mb-3">
              Unlock structured learning paths designed by mental health experts.
            </p>
            <Link to="/profile">
              <Button variant="hero" size="sm">
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Access
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
