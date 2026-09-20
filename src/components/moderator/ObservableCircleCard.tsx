import { Users, Eye, ExternalLink, LogOut } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CircleWithMembers } from './types';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation('moderator');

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
                  {t('observableCircleCard.observing')}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{circle.topic}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <Badge variant="secondary">
              <Users className="h-3 w-3 mr-1" />
              {t('observableCircleCard.members', { count: circle.member_count })}
            </Badge>
            {circle.is_observing ? (
              <>
                <Button
                  variant="hero"
                  size="sm"
                  onClick={() => onGetMeetingLink(circle.id)}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  {t('observableCircleCard.joinMeeting')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onLeaveAsObserver(circle.id)}
                  disabled={leavingCircleId === circle.id}
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  {leavingCircleId === circle.id ? t('observableCircleCard.leaving') : t('observableCircleCard.leave')}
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
                {joiningCircleId === circle.id ? t('observableCircleCard.joining') : t('observableCircleCard.observe')}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
