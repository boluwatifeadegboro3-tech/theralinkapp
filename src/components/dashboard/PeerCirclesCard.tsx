import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users, Lock, Crown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';

interface PeerCirclesCardProps {
  isPremium: boolean;
  hasRiskFlag: boolean;
}

export const PeerCirclesCard = memo(function PeerCirclesCard({ isPremium, hasRiskFlag }: PeerCirclesCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <Card className={`md:col-span-2 lg:col-span-2 ${!isPremium ? 'relative overflow-hidden' : ''}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          {t('circles.title')}
          <FeatureInfo info={t('featureInfo.circles')} />
          {!isPremium && <Lock className="h-4 w-4 text-muted-foreground" />}
        </CardTitle>
        <CardDescription>{t('circles.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        {isPremium ? (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {t('circles.description')}
            </p>
            <Link to="/circles">
              <Button variant="soft" className="w-full sm:w-auto" disabled={hasRiskFlag}>
                {t('circles.viewAll')}
              </Button>
            </Link>
          </>
        ) : (
          <div className="text-center py-2">
            <p className="text-sm text-muted-foreground mb-3">
              Join moderated peer support groups on topics like anxiety, burnout, and relationships.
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
