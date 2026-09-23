import { Card, CardContent } from '@/components/ui/card';
import { ObservableCircleCard } from './ObservableCircleCard';
import type { CircleWithMembers } from './types';
import { useTranslation } from 'react-i18next';

interface ModeratorCirclesTabProps {
  circles: CircleWithMembers[];
  joiningCircleId: string | null;
  leavingCircleId: string | null;
  onJoinAsObserver: (circleId: string) => void;
  onLeaveAsObserver: (circleId: string) => void;
  onGetMeetingLink: (circleId: string) => void;
}

export function ModeratorCirclesTab({
  circles,
  joiningCircleId,
  leavingCircleId,
  onJoinAsObserver,
  onLeaveAsObserver,
  onGetMeetingLink,
}: ModeratorCirclesTabProps) {
  const { t } = useTranslation('moderator');

  if (circles.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {t('moderatorCirclesTab.noCircles')}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {circles.map((circle) => (
        <ObservableCircleCard
          key={circle.id}
          circle={circle}
          joiningCircleId={joiningCircleId}
          leavingCircleId={leavingCircleId}
          onJoinAsObserver={onJoinAsObserver}
          onLeaveAsObserver={onLeaveAsObserver}
          onGetMeetingLink={onGetMeetingLink}
        />
      ))}
    </div>
  );
}
