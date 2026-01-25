import { Bell } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Circle, WaitlistInvite } from './types';

interface WaitlistInviteBannerProps {
  invite: WaitlistInvite;
  circles: Circle[];
  loading: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

const getTimeRemaining = (expiresAt: string): string => {
  const now = new Date();
  const expires = new Date(expiresAt);
  const diff = expires.getTime() - now.getTime();
  
  if (diff <= 0) return 'Expired';
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${minutes}m remaining`;
};

export function WaitlistInviteBanner({
  invite,
  circles,
  loading,
  onAccept,
  onDecline,
}: WaitlistInviteBannerProps) {
  return (
    <Card className="mb-6 border-primary bg-primary/5">
      <CardContent className="py-4">
        <div className="flex items-start gap-3">
          <Bell className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-foreground mb-1">A spot has opened up!</p>
            <p className="text-sm text-muted-foreground mb-3">
              {circles.find(c => c.id === invite.circle_id)?.title || 'A circle'} has a spot available for you.
            </p>
            <p className="text-xs text-primary mb-3">
              {getTimeRemaining(invite.expires_at)}
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={onAccept} disabled={loading}>
                Accept & Join
              </Button>
              <Button variant="outline" size="sm" onClick={onDecline} disabled={loading}>
                Decline
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
