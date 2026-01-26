import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardIllustration } from './DashboardIllustration';

interface PeerCirclesCardProps {
  isPremium: boolean;
  hasRiskFlag: boolean;
}

export const PeerCirclesCard = memo(function PeerCirclesCard({ isPremium, hasRiskFlag }: PeerCirclesCardProps) {
  const { t } = useTranslation('dashboard');

  return (
    <div 
      className="flex flex-col items-center text-center p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200 md:col-span-2 lg:col-span-2"
    >
      <DashboardIllustration 
        type="circles" 
        size="lg"
        variant={isPremium ? 'primary' : 'muted'}
      />
      
      <h3 className="text-lg font-semibold mt-4 mb-1.5 text-foreground">
        {t('circles.title')}
      </h3>
      
      <p className="text-sm text-muted-foreground mb-4 max-w-[280px]">
        {t('circles.description')}
      </p>

      {isPremium ? (
        <Link to="/circles" className="w-full max-w-[200px]">
          <Button variant="soft" className="w-full rounded-full" disabled={hasRiskFlag}>
            {t('circles.viewAll')}
          </Button>
        </Link>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4 max-w-[280px]">
            Join moderated peer support groups on topics like anxiety, burnout, and relationships.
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
