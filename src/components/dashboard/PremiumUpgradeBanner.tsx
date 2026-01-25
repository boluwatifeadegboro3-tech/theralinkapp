import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PremiumUpgradeBannerProps {
  isPremium: boolean;
}

export function PremiumUpgradeBanner({ isPremium }: PremiumUpgradeBannerProps) {
  if (isPremium) return null;

  return (
    <div className="mb-6">
      <Card className="border-2 border-accent/50 bg-gradient-to-r from-accent/10 to-primary/10">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                <Crown className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Upgrade to Premium</h3>
                <p className="text-sm text-muted-foreground">
                  Unlock guided tracks, peer circles, AI insights, and more.
                </p>
              </div>
            </div>
            <Link to="/profile" className="w-full sm:w-auto">
              <Button variant="hero" className="w-full sm:w-auto">
                <Crown className="w-4 h-4 mr-2" />
                View Plans
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
