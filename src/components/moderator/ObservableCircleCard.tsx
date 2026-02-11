import { Users, Eye, ExternalLink, LogOut } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CircleWithMembers } from './types';

interface ObservableCircleCardProps {
  circle: CircleWithMembers;
  joiningCircleId: string | null;
  leavingCircleId: string | null;
  onJoinAsObserver: (circleId: string) => void;
  onLeaveAsObserver: (circleId: string) => void;
  onGetMeetingLink: (circleId: string) => void;
}

export function ObservableCircleCard({
  circle,
  joiningCircleId,
  leavingCircleId,
  onJoinAsObserver,
  onLeaveAsObserver,
  onGetMeetingLink,
}: ObservableCircleCardProps) {
  return (
    <Card className={circle.is_observing ? 'border-primary/30 bg-primary/5' : ''}>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-foreground">
                {circle.title}
                {circle.circle_label && (
                  <Badge variant="secondary" className="ml-2 text-xs font-bold">
                    {circle.circle_label}
                  </Badge>
                )}
              </h3>
              {circle.is_observing && (
                <Badge variant="outline" className="text-xs">
                  <Eye className="h-3 w-3 mr-1" />
                  Observing
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{circle.topic}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Badge variant="secondary">
              <Users className="h-3 w-3 mr-1" />
              {circle.member_count}/10
            </Badge>
            {circle.is_observing ? (
              <>
                <Button
                  variant="hero"
                  size="sm"
                  onClick={() => onGetMeetingLink(circle.id)}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Join Meeting
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onLeaveAsObserver(circle.id)}
                  disabled={leavingCircleId === circle.id}
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  {leavingCircleId === circle.id ? 'Leaving...' : 'Leave'}
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onJoinAsObserver(circle.id)}
                disabled={joiningCircleId === circle.id}
              >
                <Eye className="h-4 w-4 mr-1" />
                {joiningCircleId === circle.id ? 'Joining...' : 'Observe'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
